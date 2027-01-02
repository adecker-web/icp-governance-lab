"""Derive the exploratory review counts independently from timestamps and predictions."""
import runpy
from fractions import Fraction
r=runpy.run_path('recall109/replay.py')
get,fit,rows,predict,model,stamp=[r[k] for k in ['get','fit','rows','predict','model','stamp']]
challenge=get('recall109/challenge')
entries=[]
for group in ('fresh','replay'):
    for f in r['inputs'][group]:
        for v in f['checks']:
            if v['until']-v['asOf']!=86400:continue
            x=v['x']
            high=x[3]>=5000
            yes=stamp.get(v['id'],10**30)<v['until']*10**9
            entries.append(dict(**v,wrong=high!=yes,high=high))
entries.sort(key=lambda e:(e['asOf'],e['id']))
ids=sorted({e['id'] for e in entries})
errors={j for j,e in enumerate(entries) if e['wrong']}
assert len(entries)==46 and len(ids)==23
def memory(exclude=None,tol=25,late=0):
    result=set()
    for j,e in enumerate(entries):
        for v in entries:
            if v['id']==exclude or not v['wrong'] or v['until']+late*86400>=e['asOf']:continue
            if v['high']!=e['high'] or v['x'][:2]!=e['x'][:2]:continue
            lo,hi=sorted([v['x'][6],e['x'][6]])
            if Fraction(hi-lo,max(hi,1))<=Fraction(tol,100):
                result.add(j)
    return result
def signals(m):
    minority=set()
    for j,e in enumerate(entries):
        answer=predict(m,e['x'])
        voters=answer[15::6]
        if 0<sum(voters)<=len(voters)/2:minority.add(j)
    return minority
def measures(flags):
    hit=len(flags&errors)
    return dict(flagged=len(flags),caught=hit,cost=len(errors)-hit+len(flags)/4)
def check(flags,report):
    for k,v in measures(flags).items():assert v==report[k]
    assert len({entries[j]['id'] for j in flags})==report['reviewReleases']
    assert len({entries[j]['id'] for j in flags&errors})==report['hitReleases']
miss=signals(model)
check(miss|memory(),challenge['strategies']['union'])
check(miss,challenge['strategies']['dissent'])
check(memory(),challenge['strategies']['history'])
for test in challenge['delays']:check(miss|memory(late=test['days']),test)
for test in challenge['sweep']:check(miss|memory(tol=test['tolerance']),test)
subsets={v['id']:memory(v['id']) for v in challenge['dropMemory']}
assert sorted(subsets)==ids
for test in challenge['dropMemory']:check(miss|subsets[test['id']],test)
grid=[]
for j,test in enumerate(challenge['dropTrain']):
    assert r['train'][j]['id']==test['id']
    m=fit(rows[:j]+rows[j+1:])
    disagreement=signals(m)
    check(disagreement|memory(),test)
    grid.extend(measures(disagreement|flags) for flags in subsets.values())
assert len(grid)==challenge['combined']['tests']==1196
for k in ['flagged','caught','cost']:
    v=[a[k] for a in grid]
    assert [min(v),max(v)]==challenge['combined'][k]
assert sum(v['cost']<len(errors) for v in grid)==challenge['combined']['improved']
print('Verified 1,196 paired deletions and the exploratory counts from the original anchor times.')
