"""Post-freeze scoring only. Nothing in this module feeds back into evolution."""
import json
import numpy as np
from agent import Decoder, Policy, unpack
from evolve import ARMS, ROUNDS, fingerprint
from prompts import prompts
from verify import LeanOracle, resolve, confirm, exhaustive
from world import (NAMES, OUT, SRC, TRAIN, DEV, Bank, balanced, raw, check, digest, write)


def evaluate(rows, order, bank):
    caught,cost = bank.score(order)
    check(not confirm(rows,order,(caught,cost)),'Inconsistent primary result')
    shifts, paths, actual, wins = [0,0],0,0,[]
    for j,(r,plan) in enumerate(zip(rows,order.tolist(),strict=True)):
        fail = r[3]
        expected,clean = resolve(fail,plan)
        check(expected==bool(fail),'Bad verdict')
        early = expected and len(clean)<=4
        wins.append(early)
        shifts[(j//48)%2] += int(early)
        actual += len(clean)+1
        paths += 1+len(clean)
        for flip in range(1,len(clean)+1):
            decision,track = resolve(fail,plan,flip)
            check(decision==expected and len(track)==len(clean)+1<=17,'Single error broke recovery')
            check((decision and len(track)<=5)==early,'Budget mismatch')
    check(actual==cost and sum(shifts)==caught,'Bad totals')
    return dict(caught=caught,reports=cost,split=shifts,paths=paths,errors=0,
                order=digest(order.astype('u1').tobytes())),wins


def compare(wins,base):
    return [sum(a and not b for a,b in zip(wins,base)),sum(b and not a for a,b in zip(wins,base))]


def main():
    seal = json.loads((SRC/'frozen.json').read_bytes())
    check(seal['source']==fingerprint() and seal['lab']==Decoder('train').pin,'Source mismatch')
    check((OUT/'frozen.json').read_bytes()==(SRC/'frozen.json').read_bytes(),'Rerun training first')
    check((OUT/'Receipts49.lean').read_bytes()==(SRC/'Receipts49.lean').read_bytes(),'Recheck gate first')
    decoder = Decoder('test')
    test = balanced(49003,range(48),1536,True)
    initial = balanced(49001,TRAIN,384)
    dev = balanced(49002,DEV,512)
    check(digest(raw(dev))==seal['dev'],'Validation drift')
    with LeanOracle() as oracle:
        oracle.verify(test)
    known = {raw(r[-1]) for r in initial+dev}
    check(len(known)==len(initial+dev) and len({raw(r[-1]) for r in test})==len(test) and
          all(raw(r[-1]) not in known for r in test),'Duplicate ticket')
    hidden = {digest(raw(r[-1])) for r in test}
    held = {digest(raw(r[-1])) for r in dev}
    for tag in ARMS:
        seen = (OUT/('dockets-'+tag+'.txt')).read_text().splitlines()
        check(digest(raw(seen))==seal['runs'][tag]['cases'],'Unsealed training stream')
        check(not (set(seen) & (hidden|held)),'Overlapping splits')
    bank = Bank(test)
    freq = Bank(initial).bad.sum(0)
    rank = np.argsort(-freq,kind='stable')
    obs = bank.visible
    # Stronger control. Conditional empirical failure rates per gate and alarm pair.
    base = Bank(initial)
    pattern = base.visible.left+2*base.visible.right
    rates = [[int((base.bad[:,i]*(pattern[:,i]==n)).sum()+1)*10000//
              int((pattern[:,i]==n).sum()+2) for n in range(4)] for i in range(8)]
    table = np.array(rates)[np.arange(8),obs.left+2*obs.right]
    refs = dict(fixed=np.tile(np.arange(8),(len(test),1)),
                frequency=np.tile(rank,(len(test),1)),
                warnings=np.argsort(-obs.left-obs.right,kind='stable'),
                empirical=np.argsort(-table,kind='stable'))
    output,flags,summary = {},{},{}
    for tag,order in refs.items():
        output[tag],flags[tag] = evaluate(test,order,bank)
    steps = []
    for arm in ARMS:
        trial = seal['runs'][arm]
        policies = json.loads((SRC/(arm+'.json')).read_bytes())
        check(len(policies)==ROUNDS+1 and (OUT/(arm+'.json')).read_bytes()==raw(policies),
              'Checkpoint mismatch')
        all_scores = []
        for gen,record in enumerate(policies):
            p = Policy(record['code'],unpack(record['weights']))
            step = trial['rounds'][gen-1] if gen else None
            check(p.pin()==(step['pin'] if step else seal['seed']),'Unsealed checkpoint')
            order = p.rank(decoder,bank)
            score,marks = evaluate(test,order,bank)
            all_scores.append(score)
            if arm=='hybrid' or gen==ROUNDS:
                label = 'g'+str(gen) if arm=='hybrid' else arm
                row = dict(**score,code=p.code,pin=p.pin(),tokens=decoder.tokens(p.weights).tolist())
                if arm=='hybrid':
                    row.update(validation=step['score'] if step else trial['seed'],
                               kept=step['kept'] if step else True,
                               proposal=step['trial'] if step else trial['seed'])
                    steps.append(row)
                else:
                    output[arm] = row
                flags[label] = marks
        print(arm,[(x['caught'],x['reports']) for x in all_scores],flush=True)
        summary[arm] = all_scores
    write('all.json',summary)
    final = flags['g'+str(ROUNDS)]
    blocked = [sum(1 for j,r in enumerate(test) if r[3] and j//48%2==b) for b in range(2)]
    result = dict(lab=decoder.pin,names=NAMES,blocked=blocked,rows=[r[:4] for r in test],
                  descriptions=prompts(True),steps=steps,controls=output,
                  frequency=rank.tolist(),rates=rates,train=seal['leanRows'],
                  differences={k:compare(final,x) for k,x in flags.items()},
                  exhaustive=exhaustive(),validation=int(Bank(dev).blocked.sum()),
                  freeze=digest(raw(seal)),testHash=digest(raw(test)))
    print('Controls',[(k,v['caught'],v['reports']) for k,v in output.items()])
    print('Blocked',blocked,'Held cases',len(test),'Final vs others',result['differences'])
    print('Study',write('study.json',result))


if __name__=='__main__':
    main()
