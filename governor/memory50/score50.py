"""Out-of-sample scoring. No training or selection. All permutations use the same cases."""
import base64
import json
import numpy as np
from core50 import (SRC, OUT, STREAMS, ARMS, KINDS, check, digest, raw, source, write,
                    Bank, balanced, validation, lean_digest, metrics, init)
from run import courses, everything, load_run
from fresh import HeldDecoder, wording
from verify import LeanOracle, confirm, resolve, exhaustive
from protect import protect


def positions(bank,order):
    hits = np.take_along_axis(bank.bad,order,axis=1)
    return np.where(bank.blocked,hits.argmax(axis=1)+1,8)


def summarize(rows,bank,order,original,previous=None):
    hits,cost = metrics(bank,order)
    check(confirm(rows,order,(sum(hits),cost))==0,'Wrong verdict')
    pos = positions(bank,order)
    check(int(2*pos.sum()+len(rows))==cost,'Report count')
    def delta(base):
        return [int(((base>2)&(pos<=2)).sum()),int(((base<=2)&(pos>2)).sum())]
    counts = [int((pos.reshape(-1,48)[k::2]<=2).sum()) for k in range(2)]
    return dict(hits=hits,cost=cost,split=counts,net=delta(original),
                step=delta(original if previous is None else previous),
                order=digest(order.astype('u1').tobytes()))


def replay_faults(rows,plan):
    total = 0
    for row,checks in zip(rows,plan.tolist(),strict=True):
        truth,clean = resolve(row[3],checks)
        check(truth==bool(row[3]),'Bad complete answer')
        total += len(clean)+1
        for i in range(1,len(clean)+1):
            decision,reports = resolve(row[3],checks,i)
            check(truth==decision and len(reports)==len(clean)+1<=17,'Error escaped')
            check((decision and len(reports)<=5)==(truth and len(clean)<=4),'Budget ambiguity')
    return total


def projection(policy,decoder):
    z,table = policy.components(decoder)
    return dict(z=z.tolist(),table=table.tolist(),pin=policy.pin())


def main():
    for name in ['freeze.json','Decisions50.lean']:
        check((SRC/name).read_bytes()==(OUT/name).read_bytes(),'Unconfirmed seal '+name)
    frozen = json.loads((SRC/'freeze.json').read_bytes())
    check(source()==frozen['source'],'Code differs from freeze')
    decoder = HeldDecoder()
    rows = balanced(50003,range(48),6144,True)
    blind = set()
    for group in validation()+[everything(courses(s)) for s in STREAMS]+[rows]:
        for r in group:
            token = digest(raw(r[-1]))
            check(token not in blind,'Overlapping test filing')
            blind.add(token)
    with LeanOracle() as oracle:
        oracle.verify(rows)
    check(exhaustive()==1276,'Error paths')
    # The simulator supplies an operation from the independent dossier to the
    # optional guard. No operation tag enters the blind policy.
    trusted = np.array([r[-1][0] for r in rows])
    bank = Bank(rows)
    seed = init()
    base = seed.rank(decoder,bank.visible)
    ref = positions(bank,base)
    start = summarize(rows,bank,base,ref)
    fixed = protect(base,base,trusted)
    static = summarize(rows,bank,fixed,ref)
    check((positions(bank,fixed)<=ref).all(),'Fixed protection regressed')
    check(np.array_equal(protect(base,base),base),'Missing tag changed order')
    blocked = np.bincount(trusted[bank.blocked],minlength=8).tolist()
    print('Initial',start,'Fixed safeguard',static,'Blocked',blocked,flush=True)
    series = []
    display = [dict(result=start,validation=frozen['start'],model=projection(seed,decoder))]
    checked = replay_faults(rows,base)
    for stream in STREAMS:
        group = {}
        for arm in ARMS:
            lineage,chain = load_run(stream,arm,frozen)
            original = base
            guarded = base
            checkpoints = []
            for i,(row,model) in enumerate(zip(lineage['rounds'],chain[1:],strict=True)):
                plan = model.rank(decoder,bank.visible)
                rec = summarize(rows,bank,plan,ref,positions(bank,original))
                checkpoints.append(rec)
                original = plan
                if arm=='adaptive':
                    old = guarded
                    guarded = protect(old,plan,trusted)
                    check((positions(bank,guarded)<=positions(bank,old)).all(),'Guard delayed a case')
                    if stream==STREAMS[0]:
                        shield = summarize(rows,bank,guarded,ref,positions(bank,old))
                        display.append(dict(result=rec,validation=row['score'],model=projection(model,decoder),
                            allowed=row['allowed'],memory=row['memory'],edit=row['name'],shield=shield,
                            adapter=model.export()['weights']!=chain[i].export()['weights']))
                        checked += replay_faults(rows,plan)
            group[arm] = checkpoints
            if arm=='adaptive':
                group['protected'] = summarize(rows,bank,guarded,ref)
                if stream==STREAMS[0]:
                    checked += replay_faults(rows,guarded)
                    print('Primary protected',group['protected'],flush=True)
            print(stream,arm,[(sum(r['hits']),r['cost']) for r in checkpoints],flush=True)
        series.append(group)
    payload = bytes(x for r in rows for x in r[1:4])
    result = dict(streams=list(STREAMS),arms=list(ARMS),kinds=KINDS,labels=wording(),
                  cases=base64.b64encode(payload).decode('ascii'),initial=start,blocked=blocked,
                  fixed=static,series=series,display=display,inputs=decoder.pin,
                  seal=digest((SRC/'freeze.json').read_bytes()),verified=checked,held=lean_digest(rows))
    print('Primary test',write('test.json',result),checked,'transcripts')


if __name__=='__main__':
    main()
