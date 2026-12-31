"""Validate retention, training boundaries, rollback and the optional safeguard."""
import base64
import json
import sys
import numpy as np

sys.path.insert(0,'memory50')
from core50 import (SRC, OUT, STREAMS, ARMS, admissible, key, source, digest, validation,
                    lean_digest, Bank, Decoder, pair, init)
from run import load_run, courses, everything
from protect import protect, verify_guard
from verify import exhaustive

seal = json.loads((SRC/'freeze.json').read_bytes())
assert seal['source']==source() and seal['verified']==8896
assert exhaustive()==1276


def members(text,size):
    data = base64.b64decode(text,validate=True)
    assert len(data)==192
    ids = {i for i in range(1536) if (data[i//8]>>(i%8))&1}
    assert len(ids)==size
    return ids


def reject(f):
    try:
        f()
    except ValueError:
        return
    raise AssertionError('Accepted malformed evidence')


def suite(a,b,c):
    return [[[a,b]+[0]*6,c],[[b,a]+[0]*6,c]]


old = suite(9,9,300)
assert admissible(old,suite(10,10,300))
assert admissible(old,suite(9,9,299))
assert not admissible(old,old)
assert not admissible(old,suite(11,8,290))
assert not admissible(old,suite(10,10,301))
assert not admissible(old,suite(10,10,300),errors=1)
assert admissible(old,suite(11,8,290),strict=False)
reject(lambda:admissible(old,old[:1]))
reject(lambda:admissible(old,[[[1]*7,11],old[1]]))
reject(lambda:admissible(old,suite(-1,0,0)))

full = '--full' in sys.argv
records = validation()
assert seal['suites']==[lean_digest(r) for r in records]
if full:
    suites = [(Bank(r),Decoder(b)) for b,r in zip(('train','test'),records)]
    assert pair(suites,init())==seal['start']

vetoes = worse = costly = count = 0
for seed in STREAMS:
    assert digest((json.dumps(everything(courses(seed)),sort_keys=True,separators=(',',':'))+'\n').encode())==seal['streams'][str(seed)]
    for arm in ARMS:
        log,chain = load_run(seed,arm,seal)
        if seed==50100 and arm=='adaptive':
            prior_weights = chain[0].policy.weights
            final_weights = chain[-1].policy.weights
            assert sum(w.size for w in final_weights)==4384
            assert sum(np.count_nonzero(a!=b) for a,b in zip(prior_weights,final_weights))==1827
        strict = arm!='aggregate'
        pool = set(range(384))
        prior = seal['start']
        credit = [0]*4
        for g,row in enumerate(log['rounds']):
            new = set(range(384+192*g,576+192*g))
            mem = row['memory']
            saved = members(mem['retained'],384)
            replay = members(mem['replay'],192)
            assert replay<=saved<=pool|new
            assert len(pool-saved)==mem['dropped'] and len(pool&replay)==mem['older']
            assert sum(mem['allocation'])==192 and min(mem['allocation'])>=0
            if arm=='recent':
                assert replay==new
            if arm in ('adaptive','aggregate'):
                rewards = mem['reward']
                assert len(rewards)==4
                credit = [max(-96,min(96,(3*c+2*(r-sum(rewards)//4))//4)) for c,r in zip(credit,rewards)]
                assert min(mem['allocation'])>0 and mem['credit']==credit
            else:
                assert mem['reward']==[] and max(mem['allocation'])==192
            pool = saved
            value = row['score']
            if row['program'] is None:
                assert row['allowed']==0 and value==prior and row['prior']==row['id']
            else:
                assert admissible(prior,value,strict=strict) and 0<row['allowed']<=48
                assert 0<=row['pick']<48
            if full:
                assert pair(suites,chain[g+1])==value
            if strict and key(row['best'])>key(value):
                best = row['best']
                assert not admissible(prior,best)
                vetoes += 1
                worse += any(x<y for (a,_),(b,_) in zip(prior,best) for x,y in zip(b,a))
                costly += any(d>c for (_,c),(_,d) in zip(prior,best))
            prior = value
            count += 1
assert (count,vetoes,worse,costly)==(90,43,38,19)

# Exhaust every possible starting order for each kind. A reversed proposal
# deliberately tries to move the first check to the end.
from itertools import permutations
before = np.array(list(permutations(range(8))))
proposal = before[:,::-1]
assert np.array_equal(protect(before,proposal),before)
assert np.array_equal(protect(before,proposal,[-1]*len(before)),before)
for k in range(8):
    tag = np.full(len(before),k)
    after = protect(before,proposal,tag)
    if k>=5:
        assert (after[:,0]==0).all()
    else:
        for i in range(1,8):
            if i!=3 or k==4:
                assert ((after==i).argmax(1)<=(before==i).argmax(1)).all()
reject(lambda:protect(before[:1],proposal[:1],[8]))
reject(lambda:protect(before[:1],proposal[:1],[True]))
reject(lambda:protect(before[:1],np.zeros((1,8),dtype=int),[0]))
reject(lambda:verify_guard(before[:1],proposal[:1],None))
reject(lambda:verify_guard(before[:1],proposal[:1],[4]))
reject(lambda:verify_guard(before[:1],proposal[:1],[7]))
if full:
    for name in ['freeze.json','Decisions50.lean','test.json',*seal['runs']]:
        assert (OUT/name).read_bytes()==(SRC/name).read_bytes()
print('Verified all 90 memory records, 43 vetoes and 40,320 prior orders for each operation')
