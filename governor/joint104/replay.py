"""Reconstruct the two priors, timeline, rollout paths and scores using exact ratios."""
import hashlib, json, re, runpy, sys
from fractions import Fraction as F
from pathlib import Path
from statistics import mean

prev=runpy.run_path('direction103/replay.py')
up=prev['prior']
get,sha,span,stamp,docs,cue,ref,marks=[up[k] for k in ('get','sha','span','stamp','docs','cue','ref','marks')]
ns=10**9
lock=get('joint104/lock')
fleet=get('joint104/fleet')
base={(r['id'],r['j']):r for r in prev['records']}
def traits(i):
    t,h=span(i)
    d=docs[i]
    linked=any(v['version']!=d['version'] and d['filed']-86400<=v['filed']<t and stamp[v['id']]>=t*ns
               and (v['base']==d['version'] or (d['base'] and d['base'] in (v['base'],v['version'])))
               for v in docs.values())
    return [cue(d),int(linked)]
def outcome(i,j):
    t,h=span(i)
    start=(t+marks[j])*ns
    if stamp[i]>h*ns:return 0
    if stamp[i]<start:return 3
    return 2 if stamp[i]<start+86400*ns else 1
train=[]
for r in up['history']:
    i=r['id']
    t,h=span(i)
    assert t==r['t'] and t*ns<=stamp[i]
    train.append(dict(id=i,t=t,h=h,code=traits(i)+[outcome(i,j) for j in range(6)]))
def cell(c,p,j,drop=None):
    cases=[r['code'][2+j] for r in train if r['id']!=drop and r['code'][:2]==[c,p] and r['code'][2+j]!=3]
    return [cases.count(2),len(cases)-cases.count(0),len(cases)]
model=[cell(c,p,j) for c in range(4) for p in range(2) for j in range(6)]
assert lock['model']==model and lock['memory']==sha(train)
for f,digest in lock['source'].items():
    assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==digest
assert lock['phase103']==prev['rule']
rule=sha([lock['source'],prev['rule'],sha(train),model])
assert rule==lock['rule']
def predict(x,drop=None,remove=0):
    c,p,j,d,t,a,b=x
    a=max(0,a-remove)
    soon,by,n=cell(c,p,j,drop)
    # Three independent pseudo-counts. Round the two marginal probabilities.
    weights=[8*F(prob,10000)+v for prob,v in zip([t,d-t,10000-d],[soon,by-soon,n-by])]
    assert sum(weights)==n+8
    next_day=int(10000*weights[0]/sum(weights))
    end=int(10000*(1-weights[2]/sum(weights)))
    factor=1-F(a,a+b+8)
    D,T=int(end*factor),int(next_day*factor)
    return [1,D,T,D-T,10000-D,end,next_day,int(d*factor),int(t*factor),soon,by,n]
def name(d):
    return re.search(r'^GuestOS (.+?) changes\.',d['text'],re.I)[1].strip().lower()
def rollout(i,e):
    if str(i) not in fleet:
        assert not (e and e['role']==1 and e['cue']==3 and docs[i]['kind']==1 and docs[i]['base'])
        return None
    d,c=docs[i],docs[e['child'][0]]
    t,_=span(i)
    assert e['role']==1 and d['kind']==1 and cue(c)==3 and c['base']==d['version']
    pairs=fleet[str(i)]
    assert len(pairs)==len(dict(pairs))==47
    if '--inputs' in sys.argv:
        states={s['key']:(s['state'] or {}).get('revision','') for s in get('build/78/seeds')['seeds']}
        for w in get('build/78/writes'):
            if int(w['ns'])<t*ns and w['key'] in states:
                states[w['key']]=(w['state'] or {}).get('revision','')
        assert sorted(map(list,states.items()))==pairs
    matches=[ref(v) for v in docs.values() if v['filed']<d['filed']-86400 and v['base']==d['base']
             and v['version'] not in (d['base'],d['version']) and cue(v)==3 and name(v)==name(c)]
    active=[v for v in pairs if v[1] in {row[1] for row in matches}]
    baseline=[v for v in pairs if v[1]==d['base']]
    return dict(at=t,label=name(c),matches=matches,active=active,base=baseline)
inputs={'train':train}
records=[]
rows=[]
for group in ['fresh','replay']:
    inputs[group]=[]
    for f in prev['data'][group]:
        i,e=f['id'],f['e']
        t,h=span(i)
        assert all(v['h']<t for v in train)
        info=rollout(i,e)
        counts=[len(info['active']),len(info['base'])] if info else [0,0]
        evidence=dict(pair=e,rollout=info)
        checks=[]
        tests=[]
        for j,offset in enumerate(marks):
            if outcome(i,j)==3:break
            old=base[i,j]
            d,q=old['answer'][1:3]
            x=traits(i)+[j,d,q]+counts
            v=dict(id=i,j=j,asOf=t+offset,previous=old['key'],x=x)
            checks.append(v)
            ans=predict(x)
            key=f'{i}/{j}/'+sha([rule,t,h,evidence,v])
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            tests.append(dict(j=j,by=[d,ans[5],ans[7],ans[1]],next=[q,ans[6],ans[8],ans[2]],tomorrow=int(outcome(i,j)==2)))
        inputs[group].append(dict(id=i,t=t,h=h,e=evidence,checks=checks))
        rows.append(dict(id=i,role=e['role'] if e else 0,y=int(stamp[i]<=h*ns),tests=tests))
report=get('joint104/report')
assert inputs==get('joint104/input') and records==get('joint104/records') and rows==report['rows']
csv=prev['csv']
wire='SSGI104 '+rule+'\n'+''.join(csv(a)+'\n' for a in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
digest=hashlib.sha256(wire.encode()).hexdigest()
assert digest==get('joint104/manifest')['checkpoint'] and wire==get('joint104/opening')['wire']
def score(part,k,drop=None,remove=0):
    costs=[]
    for r in part:
        y=r['y']
        trials=[]
        for v in r['tests']:
            d,q=v['by'][k],v['next'][k]
            if drop or remove:
                x=lookup[r['id'],v['j']]
                d,q=predict(x,drop,remove)[1:3]
            error=(q-10000*v['tomorrow'],d-q-10000*(y-v['tomorrow']),10000*y-d)
            trials.append([sum(a*a for a in error),error[2]**2,error[0]**2])
        costs.append([F(sum(col),len(trials)*10**8) for col in zip(*trials)])
    return dict(zip(('joint','by','next'),map(mean,zip(*costs))))
lookup={(r['id'],r['j']):r['x'] for r in records}
def verify(result,target):
    for m,x in result.items():prev['check'](target[m],x)
for g,v in [('all',report['all']),*report['groups'].items()]:
    part=rows if g=='all' else [r for r in rows if r['id'] in {f['id'] for f in inputs[g]}]
    for k,z in enumerate(v['scores']):
        verify(score(part,k),z)
        for j,l in [(0,'first'),(2,'hour12')]:
            sample=[r for r in part if len(r['tests'])>j]
            assert len(sample)==z[l]['n']
            for y,which in enumerate(['falseAlarms','misses']):
                assert z[l][which]==[r['id'] for r in sample if r['y']==y and (r['tests'][j]['by'][k]>=5000)!=y]
assert [g['ids'] for g in report['families']]==[g['ids'] for g in prev['report']['families']]
for group in [*report['families'],report['withoutBoth']]:
    part=[r for r in rows if r['id'] not in group['ids']]
    for k,label in [(0,'baseline'),(3,'joint')]:
        prev['check'](group[label],score(part,k)['joint'])
assert {r['id'] for r in report['refits']}=={r['id'] for r in train}
for r in report['refits']:verify(score(rows,3,drop=r['id']),r)
for r in report['removals']:verify(score(rows,3,remove=r['removed']),r)
net={m:str(v-score(rows,3)[m]) for m,v in score(rows,0).items()}
output=dict(releases=len(rows),checks=len(records),training=len(train),snapshots=len(fleet),
            refits=len(report['refits']),removals=len(report['removals']),checkpoint=digest,exactReductions=net)
Path('build/104').mkdir(parents=True,exist_ok=True)
Path('build/104/independent.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
print('Independent Phase 104 replay passed',output)

# Rebuild the polynomial by interpolation at 0, 1/2 and 1 rather than
# reusing the cross-product implementation. Check the Lean constants.
bounds=get('joint104/blend')
theorem=Path('joint104/Blend.lean').read_text()
for key,ids in [('all',[r['id'] for r in rows]),('sep',[v['id'] for v in inputs['fresh']]),
                ('group',next(f['ids'] for f in report['families'] if len(f['ids'])==11))]:
    p=bounds[key]
    part=[r for r in rows if r['id'] in ids]
    assert p['ids']==ids and p['denominator']==len(ids)*60*10**8
    def deviation(r,t,i):
        early=t['next'][i]-t['tomorrow']*10000
        total=t['by'][i]-r['y']*10000
        return [early,total-early,-total]
    def blend_at(weight):
        return sum(F(60,len(r['tests']))*sum(((1-weight)*a+weight*b)**2 for a,b in
                   zip(deviation(r,t,0),deviation(r,t,3))) for r in part for t in r['tests'])
    zero,half,full=map(blend_at,[0,F(1,2),1])
    second=2*(full+zero-2*half)
    first=full-zero-second
    assert [zero,first,second]==[p[k] for k in ['constant','linear','square']]
    coincide=all(deviation(r,t,i)==deviation(r,t,i+2) for i in (0,1) for r in part for t in r['tests'])
    assert coincide==p['identical']
    if key!='all':
        assert coincide and min(first,second)>0 and f'change {first} {second} n m' in theorem
print('Verified the exact polynomial coefficients for all three groups.')
