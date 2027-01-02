"""Rebuild the model and each decision with rational arithmetic and a separate input path."""
import json, re, runpy, sys
from collections import Counter
from fractions import Fraction as F
from itertools import zip_longest
from hashlib import sha256
from pathlib import Path
from statistics import mean

prior=runpy.run_path('timing107/replay.py')
get,sha,csv,docs,stamp=map(prior.get,['get','sha','csv','docs','stamp'])
ref=prior['prior']['ref']
cue=prior['prior']['old']['old']['cue']
fixed=get('mix108/lock')
report=get('mix108/report')
fleet=dict(get('mix108/fleets'))
assert len(fleet)==75
previous={(r['id'],r['j']):r for r in prior['records']}
if '--inputs' in sys.argv:
    seeds=get('build/78/seeds')['seeds']
    writes=get('build/78/writes')
    assert all(int(v['ns'])<=int(w['ns']) for v,w in zip(writes,writes[1:]))
def label(d):
    s=re.match(r'GuestOS (.+?) changes\.',d['text'],re.I)
    return s[1].strip().lower() if s else ''
def reconstruct(i,t):
    rows=fleet[i]
    if '--inputs' in sys.argv:
        current={s['key']:(s.get('state') or {}).get('revision') or '' for s in seeds}
        assert len(current)==47
        for w in writes:
            if int(w['ns'])>=t*10**9:break
            if w['key'] in current:current[w['key']]=(w.get('state') or {}).get('revision') or ''
        assert [list(k) for k in sorted(Counter(current.values()).items())]==rows
    d=docs[i]
    assert d['filed']<t
    v=dict(rows)
    desc=label(d) if cue(d)==3 else ''
    earlier=[a for a in docs.values() if a['filed']<t]
    p=next((a for a in earlier if desc and a['base'] and a['version']==d['base']),None)
    matched=sorted(a['id'] for a in earlier if p and a['filed']<min(p['filed'],d['filed'])
                   and a['version']!=p['base'] and a['base']==p['base'] and cue(a)==3 and label(a)==desc)
    a=sum(v.get(docs[s]['version'],0) for s in matched)
    b=v.get(p['base'],0) if p else 0
    z=[d['components'],a,b,v.get('',0),*sorted(v.values(),reverse=True)]
    return dict(subject=ref(i),label=desc,parent=ref(p['id']) if p else None,
                old=[ref(j) for j in matched],counts=rows,z=z)

def neighbors(rows):
    return [(r[2],r[3]-1,1+int(2*i>=len(rows)),r[4],r[8:]) for i,r in enumerate(rows) if r[3]]
def estimates(x,pool):
    c,p,_,t,h,n,_,_,_,*bins=x
    until=86400+21600*int(t>=21600)
    def expand(values):return sorted(v for v in values for _ in range(v))
    def metric(r,w):
        a,b=(expand(bins),expand(r[4])) if w else (bins,r[4])
        change=sum(abs(i-j) for i,j in zip_longest(a,b,fillvalue=0))
        return F(abs(n-r[3]),max(1,n,r[3]))+F(change,47**2 if w else 94)
    def estimate(k,w):
        groups=[metric(r,w) for r in pool]
        cutoff=sorted(groups)[k-1]
        def mass(end):
            val=F(end-t,h)
            for dist,(u,d,m,_,_) in zip(groups,pool):
                if dist<=cutoff:
                    overlap=max(0,min(d+3600,end)-max(d-3600,t))
                    val+=m*(3 if c==u else 1)*F(overlap,7200)
            return val
        return int(p*mass(until)/mass(h))
    return [estimate(7,False),estimate(6,False),estimate(8,False),estimate(7,True)]

train=[]
for a,b in zip(prior['prior']['training'],prior['train'],strict=True):
    i,t=a['id'],a['t']
    assert i==b['id'] and cue(docs[i])==b['code'][0]
    e=reconstruct(i,t)
    train.append(dict(id=i,e=e,code=[t,b['h'],*b['code'][:2],*e['z']]))
rows=[r['code'] for r in train]
atoms=neighbors(rows)
meta=[]
for s in [0,21600]:
    errors=[]
    for t,h,c,delay,*z in rows:
        pool=neighbors([v for v in rows if v[1]<t])
        if len(pool)<8 or not z[0] or z[3]==47 or delay<=s:continue
        truth=10000*int(delay-1<s+86400)
        errors.append([(q-truth)**2 for q in estimates([c,10000,0,s,h-t,*z],pool)])
    losses=list(map(sum,zip(*errors)))
    meta.append([*(1+sum(m>v for m in losses) for v in losses),*losses,len(errors)])
model=meta+[[c,d,m,n,*bins] for c,d,m,n,bins in atoms]
for file,digest in fixed['source'].items():assert sha256(Path(file).read_bytes()).hexdigest()==digest
rule=sha([fixed['source'],prior['rule'],sha(train),model])
assert rule==fixed['rule'] and model==fixed['model'] and fixed['memory']==sha(train)
inputs=dict(train=train)
records=[]
scores=[]
for g in ['fresh','replay']:
    inputs[g]=[]
    for f in prior['inputs'][g]:
        i,t,h=f['id'],f['t'],f['h']
        e=reconstruct(i,t)
        checks=[]
        anchors=[]
        for j,c in enumerate(f['checks']):
            prev=previous[i,j]
            s=c['asOf']-t
            p,q=c['by'],c['q']
            until=t+c['x'][5]
            x=[cue(docs[i]),p,q,s,h-t,*e['z']]
            a=dict(id=i,j=j,asOf=t+s,until=until,previous=prev['key'],x=x)
            checks.append(a)
            key=f'{i}/{j}/'+sha([rule,t,h,e,a])
            w=meta[int(s>=21600)][:4]
            values=estimates(x,atoms)
            raw=sum(v*m for v,m in zip(values,w))//sum(w)
            active=int(x[6]*x[7]>0)
            missing=int(not x[5] or x[8]==47)
            def protect(v):return min(p,q) if missing else max(min(p,q)*active,v)
            equal=sum(values)//4
            answer=[1,p,protect(raw),raw,active,equal,*values,min(p,q),missing]
            assert answer[2]<=prev['answer'][5]==p
            records.append(dict(id=i,j=j,key=key,x=x,answer=answer))
            if s in [0,21600]:
                y=int(stamp.get(i,10**30)<until*10**9)
                anchors.append(dict(id=i,j=j,y=y,estimates=[q,prev['answer'][2],*values,equal,raw,protect(equal),protect(raw)]))
        scores.append(dict(id=i,checks=anchors))
        inputs[g].append(dict(id=i,t=t,h=h,e=e,checks=checks))
assert inputs==get('mix108/input') and records==get('mix108/records') and scores==report['rows']
wire='SSGI108 '+rule+'\n'+''.join(csv(v)+'\n' for v in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
digest=sha256(wire.encode()).hexdigest()
assert wire==get('mix108/opening')['wire'] and digest==get('mix108/manifest')['checkpoint']
def loss(group,j):
    return mean(mean(F((c['estimates'][j]-10000*c['y'])**2,10**8) for c in r['checks']) for r in group)
for g,part in [('all',report['all']),*report['periods'].items()]:
    group=scores if g=='all' else [v for v in scores if v['id'] in {r['id'] for r in inputs[g]}]
    for j,row in enumerate(part['scores']):
        assert abs(row['loss']-float(loss(group,j)))<1e-15
        for name,y in [('fp',0),('fn',1)]:
            assert row[name]==sum(c['y']==y and (c['estimates'][j]>=5000)!=y for v in group for c in v['checks'])
for item in report['omissions']+report['families']:
    remaining=[r for r in scores if r['id'] not in item['ids']]
    assert abs(item['gain']-float(1-loss(remaining,9)/loss(remaining,0)))<1e-15
assert not report['failed'] and not report['promote'] and not report['voting']
out=dict(checkpoint=digest,records=len(records),train=len(train),observed=len(atoms),releases=len(scores),
         weights=[v[:4] for v in meta],gain=str(1-loss(scores,9)/loss(scores,0)),equalMinusLearned=str(loss(scores,8)-loss(scores,9)))
Path('build/108').mkdir(exist_ok=True,parents=True)
Path('build/108/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Reproduced the fleet evidence, weights, outputs, calls and losses',out)
