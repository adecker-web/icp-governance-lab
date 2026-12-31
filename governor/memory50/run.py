"""Learn online retention and evaluate edits on two predeclared validation suites."""
import json
from core50 import (OUT, SRC, STREAMS, ARMS, TRAIN, ROUNDS, Model, Bank, Decoder, init,
                    pinned, validation, key, pair, admissible, write, raw, digest, check,
                    balanced, source, lean_digest)
from retain import candidates, Item, remember
from verify import confirm, LeanOracle, exhaustive


def courses(seed):
    # No arm can generate itself an easier sequence. Alternate ordinary
    # and noisy evidence waves. Probe batches are strictly training-only.
    initial = balanced(seed,TRAIN,384,True)
    batches = [(balanced(seed+2*g+1,TRAIN,192,g%2==1),
                balanced(seed+2*g+2,TRAIN,96,True)) for g in range(ROUNDS)]
    return initial,batches


def everything(stream):
    initial,batches = stream
    return initial+[x for wave in batches for group in wave for x in group]


def audit_choice(policy, suites, records, scores):
    for (bank,dec),rows,(hits,cost) in zip(suites,records,scores,strict=True):
        plan = policy.rank(dec,bank.visible)
        check(confirm(rows,plan,(sum(hits),cost))==0,'Incorrect completed decision')
        other = [0]*8
        for r,order in zip(rows,plan.tolist(),strict=True):
            if any(r[3] & (1<<i) for i in order[:2]):
                other[r[0]//6] += 1
        check(hits==other,'Per-kind score mismatch')


def study(seed,arm,suites,records,stream):
    check(arm in ARMS,'Unknown retention policy')
    decoder = suites[0][1]
    current = init()
    score = pair(suites,current)
    strict = arm!='aggregate'
    initial,batches = stream
    memory = [Item(j,r) for j,r in enumerate(initial)]
    credit = [0]*4
    trace = []
    for gen,(arrival,probe) in enumerate(batches,1):
        fresh = [Item(384+192*(gen-1)+j,r) for j,r in enumerate(arrival)]
        memory,replay,credit,stats = remember(memory,fresh,probe,current,decoder,
                                             credit,seed*32+gen,arm)
        edits = candidates(current,decoder,replay,seed*64+gen)
        values = [pair(suites,p) for _,p in edits]
        potential = [admissible(score,s,strict=strict) for s in values]
        valid = [i for i,ok in enumerate(potential) if ok]
        best = max(range(len(edits)),key=lambda i:key(values[i]))
        chosen = max(valid,key=lambda i:key(values[i])) if valid else None
        prior = current.pin()
        previous_weights = current.export()["weights"]
        if chosen is not None:
            current = edits[chosen][1]
            score = values[chosen]
        # Even rejected rounds replay the active policy before continuing.
        audit_choice(current,suites,records,score)
        payload = current.export() if chosen is not None else None
        if payload and payload["weights"]==previous_weights:
            payload["weights"] = None  # Explicitly inherit the unchanged adapter.
        log = [[label,p.pin(),s] for (label,p),s in zip(edits,values)]
        trace.append(dict(generation=gen,memory=stats,ranking=digest(raw(log)),
                          allowed=len(valid),best=values[best],pick=chosen,prior=prior,
                          program=payload,score=score,id=current.pin(),
                          name=edits[chosen][0] if chosen is not None else 'keep'))
    return dict(stream=seed,arm=arm,rounds=trace)


def load_run(s,arm,seal):
    name = str(s)+'-'+arm+'.json'
    result = pinned(SRC/name,seal['runs'][name])
    check(result['stream']==s and result['arm']==arm,'Invalid training record')
    chain = [init()]
    for row in result['rounds']:
        check(row['prior']==chain[-1].pin(),'Invalid parent')
        item = row['program']
        if item and item['weights'] is None:
            item = dict(item,weights=chain[-1].export()['weights'])
        chain.append(Model.load(item) if item else chain[-1])
        check(row['id']==chain[-1].pin(),'Checkpoint mismatch')
    check(len(chain)==ROUNDS+1,'Invalid chain')
    return result,chain


def main():
    check(digest((SRC/'PROTOCOL.md').read_bytes())==
          '8d4df57fb43963b7ac0d3f00354260ebd56460c86fe8db2f25ce8fd12aed95ff','Changed protocol')
    check(exhaustive()==1276,'Incomplete error cases')
    records = validation()
    suites = [(Bank(r),Decoder(b)) for b,r in zip(('train','test'),records)]
    check(init().policy.pin()==json.loads((SRC.parent/'rsi49/study.json').read_bytes())['steps'][-1]['pin'],
          'Incorrect starting adapter')
    prior = pair(suites,init())
    check(prior[1]==[[81,113,99,110,98,191,190,187],10076],'Phase 49 replay mismatch')
    audit_choice(init(),suites,records,prior)
    seal = dict(start=prior,runs={},suites=[lean_digest(r) for r in records],
                lab=[d.pin for _,d in suites],streams={})
    seen = set()
    with LeanOracle() as oracle:
        def verify(rows):
            oracle.verify(rows)
            for r in rows:
                uid = digest(raw(r[-1]))
                check(uid not in seen,'Duplicate dossier')
                seen.add(uid)
        for rows in records:
            verify(rows)
        for seed in STREAMS:
            stream = courses(seed)
            rows = everything(stream)
            verify(rows)
            seal['streams'][str(seed)] = digest(raw(rows))
            for arm in ARMS:
                result = study(seed,arm,suites,records,stream)
                name = str(seed)+'-'+arm+'.json'
                seal['runs'][name] = write(name,result)
                print(seed,arm,[x['name'] for x in result['rounds']],key(result['rounds'][-1]['score']),flush=True)
        seal['verified'] = oracle.count
    seal['source'] = source()
    print('Frozen',write('freeze.json',seal))


if __name__=='__main__':
    main()
