"""Reconstruct the Lab and scores via individual observations and exact fractions."""
import hashlib, json, runpy
from fractions import Fraction
from functools import lru_cache
from itertools import combinations
from pathlib import Path
from statistics import mean

# The independent previous replay checks the document archive, first registry
# transitions, selection, earlier probabilities, timing and the Phase 102 wire.
prior=runpy.run_path('paired102/replay.py')
get,sha,old=prior['get'],prior['sha'],prior['data']
prev={(a['id'],a['j']):a for a in prior['records']}
fixed=get('direction103/lock')
def revisions(e):
    if not e:
        return []
    return sorted({v for key in ('parent','child') for v in e[key][1:3] if v})

def groups(sets):
    parts=[{k} for k in sets]
    while True:
        for a,b in combinations(parts,2):
            if any(set(sets[i]) & set(sets[j]) for i in a for j in b):
                a.update(b)
                parts.remove(b)
                break
        else:
            return parts

components=groups({r['id']:revisions(r['e']) for r in old['train']})
train=[]
model={}
for r in old['train']:
    i=r['id']
    g=next(j for j,s in enumerate(components,1) if i in s)
    e=r['e']
    key=(g,e['role'],e['cue'])
    y=int(prior['stamp'][i]<=r['h']*10**9)
    assert bool(y)==bool(r['self'])
    model.setdefault(key,[]).append(y)
    train.append(dict(id=i,h=r['h'],refs=revisions(e),code=[*key,y]))
lessons=[r['code'] for r in train]
packed=[[*key,len(v),sum(v)] for key,v in model.items()]
assert packed==fixed['model'] and sha(train)==fixed['memory']
for path,value in fixed['source'].items():
    assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==value
assert fixed['phase102']==prior['fixed']['rule']
rule=sha([fixed['source'],fixed['phase102'],sha(train),packed])
assert rule==fixed['rule']

def contrast(pool):
    by={2:{},3:{}}
    for family,_,cue,y in pool:
        by[cue].setdefault(family,[]).append(Fraction(y))
    if not all(by.values()):
        return Fraction(0)
    avg=lambda k:mean(mean(v) for v in by[k].values())
    return avg(3)-avg(2)

@lru_cache(None)
def bounds(role,excluded,joint):
    pool=[a for a in lessons if a[1]==role and a[0] not in excluded]
    counts=[len({a[0] for a in pool if a[2]==c}) for c in (2,3)]
    variants=[]
    for omitted in [None,*sorted({a[0] for a in pool})]:
        remaining=[a for a in pool if a[0]!=omitted]
        variants.append(contrast(remaining))
        if omitted is None or joint:
            for i,r in enumerate(remaining):
                edited=remaining.copy()
                edited[i]=r[:3]+[1-r[3]]
                variants.append(contrast(edited))
    vals=[int(10000*v) for v in variants]
    lo,hi=min(vals),max(vals)
    reason=0 if not role else 1 if min(counts)<2 else 2 if lo<=0<=hi else 3
    return reason,counts,vals[0],lo,hi,len(vals)
def forecast(x,drop=0,joint=False):
    role,cue,j,p,q,*skip=x
    why,counts,gap,lo,hi,n=bounds(role,tuple(sorted(set(skip+[drop]))),joint)
    def act(d):
        delta=int(Fraction(d if cue==3 else -d,4))
        return min(10000,max(q,p+max(-1000,min(1000,delta))))
    closest=max(lo,min(hi,0))
    return [1,act(closest) if why==3 else p,q,act(gap) if why>=2 else p,
            why,*counts,gap+10000,lo+10000,hi+10000,n]

data={'train':train}
records=[]
results=[]
for group in ('fresh','replay'):
    data[group]=[]
    for frame in old[group]:
        e=frame['e']
        i=frame['id']
        role=e['role'] if e else 0
        cue=e['cue'] if e else 0
        assert all(r['h']<frame['t'] for r in train)
        skip=sorted({a['code'][0] for a in train if set(a['refs'])&set(revisions(e))})
        base=next(a for a in prior['rows'] if a['id']==i)
        checks=[]
        tests=[]
        for j,c in enumerate(frame['checks']):
            previous=prev[i,j]
            v=base['tests'][j]
            p=v['by'][1]
            x=[role,cue,j,p,v['next'],*skip]
            check=dict(id=i,j=j,asOf=c['asOf'],previous=previous['key'],x=x)
            checks.append(check)
            key=f'{i}/{j}/'+sha([rule,frame['t'],frame['h'],e,check])
            ans=forecast(x)
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            by=[v['by'][0],p,v['by'][4],v['by'][2] if role==2 else p,ans[3],ans[1],forecast(x,joint=True)[1]]
            tests.append(dict(j=j,by=by,next=v['next'],tomorrow=v['tomorrow'],reason=ans[4]))
        data[group].append(dict(id=i,t=frame['t'],h=frame['h'],e=e,checks=checks))
        results.append(dict(id=i,role=role,y=base['y'],tests=tests))
assert data==get('direction103/input')
assert records==get('direction103/records')
csv=lambda v:','.join(map(str,v))
wire='SSGI103 '+rule+'\n'+''.join(csv(a)+'\n' for a in packed)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
assert wire==get('direction103/opening')['wire']
digest=hashlib.sha256(wire.encode()).hexdigest()
assert digest==get('direction103/manifest')['checkpoint']
report=get('direction103/report')
assert results==report['rows']

def loss(r,k,outcome=None):
    y=r['y'] if outcome is None else outcome
    return mean(Fraction((t['by'][k]-10000*y)**2,10**8) for t in r['tests'])
def check(a,b):
    assert abs(a-float(b))<1e-13,(a,b)
def score(rows,k,s):
    check(s['by'],mean(loss(r,k) for r in rows))
    assert s['changes']==sum(t['by'][k]!=t['by'][1] for r in rows for t in r['tests'])
    for j,key in [(0,'first'),(2,'hour12')]:
        part=[r for r in rows if len(r['tests'])>j]
        assert len(part)==s[key]['n']
        for y,label in enumerate(['falseAlarms','misses']):
            assert s[key][label]==[r['id'] for r in part if r['y']==y and (r['tests'][j]['by'][k]>=5000)!=y]
for name,s in [('all',report['all']),*report['groups'].items()]:
    rows=results if name=='all' else [r for r in results if r['id'] in {v['id'] for v in data[name]}]
    for k,z in enumerate(s['scores']):
        score(rows,k,z)
    check(s['next'],mean(mean((t['next']/10000-t['tomorrow'])**2 for t in r['tests']) for r in rows))
    assert sum(len(r['tests']) for r in rows)==s['checks']
    assert sum(t['by'][3]==t['by'][5] for r in rows for t in r['tests'])==s['tiesVariant']

docs=prior['docs']
test_groups=groups({r['id']:set([docs[r['id']]['version'],docs[r['id']]['base']])-{None,''} for r in results})
assert sorted(sorted(g) for g in test_groups)==sorted(g['ids'] for g in report['families'])
for g in report['families']:
    part=[r for r in results if r['id'] not in g['ids']]
    for k,n in [(1,'baseline'),(5,'directional')]:
        check(g[n],mean(loss(r,k) for r in part))
assert len(report['refits'])==len(components)
for refit in report['refits']:
    g=refit['group']
    assert set(refit['lessonIds'])==components[g-1]
    sample=json.loads(json.dumps(results))
    for r in sample:
        for t in r['tests']:
            x=next(v['x'] for v in records if v['id']==r['id'] and v['j']==t['j'])
            t['by'][5]=forecast(x,drop=g)[1]
    score(sample,5,refit)
fragile=report['fragility']
net=sum(loss(r,1)-loss(r,5) for r in results)
assert net==Fraction(fragile['units'],60*10**8)
# Exhaustively assign every possible label where the two forecasts differ.
active=[r for r in results if any(t['by'][1]!=t['by'][5] for t in r['tests'])]
first=None
for k in range(len(active)+1):
    for subset in combinations(active,k):
        if sum(loss(r,1,r['y']^int(r in subset))-loss(r,5,r['y']^int(r in subset)) for r in active)<=0 and first is None:
            first=k
assert first==fragile['minimum']
output=dict(releases=len(results),checks=len(records),trainingFamilies=len(components),
            evaluationFamilies=len(test_groups),checkpoint=digest,refits=len(report['refits']),
            assignments=2**len(active),minimumReversals=first,exactMeanImprovement=str(net/len(results)))
Path('build/103').mkdir(parents=True,exist_ok=True)
Path('build/103/independent.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
print('Phase 103 independent checks passed',output)
