"""Independent integer forecast and exact rational exposure reconstruction."""
from pathlib import Path
from fractions import Fraction as F
from statistics import mean
from hashlib import sha256
import json, runpy

old=runpy.run_path('transfer105/replay.py')
get,sha,docs,paths,csv=map(old.get,['get','sha','docs','paths','csv'])
prior={(r['id'],r['j']):r for r in old['records']}
stamp={i:int(v) for i,v in get('paired102/events') if v is not None}
unit=10**9
training=get('survival98/training')
fixed=get('event106/lock')
report=get('event106/report')
traces={p['id']:p for p in paths}

def ref(i):
    return [docs[i][k] for k in ('id','version','base','filed','hash')]

def path(i,t):
    p=traces.get(i,dict(children=[],stream=[]))
    stop=min((t+43200)*unit,stamp.get(i,10**30))
    first={}
    for row in p['stream']:
        ns,v,key,rev=row
        if rev==docs[i]['version']:continue
        at=int(ns)//unit+1
        if at*unit<stop:first.setdefault(key,(at,row))
    return p['children'],list(first.values()),stop

train=[]
for a in training:
    i,t=a['id'],a['t']
    kids,events,stop=path(i,t)
    end=t+(24*(21-a['x'][2])+7)*3600
    y=int(stamp.get(i,10**30)<=end*unit)
    assert y==int(a['self'] is not None)
    train.append(dict(id=i,h=end,code=[len(kids),len(events),y]))
leads=[c for n,c,y in (r['code'] for r in train) if n and y]
limit=max(a['code'][0] for a in train)
cut=max(2,max(leads)+1) if leads else 48
model=[[limit,len(leads),max(leads,default=0),cut]]
for f,digest in fixed['source'].items():assert sha256(Path(f).read_bytes()).hexdigest()==digest
rule=sha([fixed['source'],old['rule'],sha(train),model])
assert rule==fixed['rule'] and model==fixed['model'] and sha(train)==fixed['memory']

def revise(p,k,threshold=cut):
    if k<threshold or p in (0,10000):return p
    odds=F(p,10000-p)/(2**min(k,4))
    return int(10000*odds/(1+odds))

records=[]
features={'train':train}
scores={}
for period in ['fresh','replay']:
    features[period]=[]
    for f in old['inputs'][period]:
        i,t,h=f['id'],f['t'],f['h']
        kids,events,stop=path(i,t)
        evidence=dict(subject=ref(i),children=[ref(k) for k in kids])
        checks=[]
        steps={t,t+21600}|{a for a,v in events}
        for at in sorted(steps):
            if at*unit>=stop:continue
            m=int(at>=t+21600)
            row=prior[i,m]
            seen=[v for a,v in events if a<=at]
            p,n,k=row['answer'][1],len(kids),len(seen)
            x=[p,n,k]
            j=len(checks)
            v=dict(id=i,j=j,asOf=at,step=m,previous=row['key'],seen=seen,x=x)
            checks.append(v)
            key=f'{i}/{j}/'+sha([rule,t,h,evidence,v])
            answer=[1,revise(p,k),int(n>limit),int(k>=cut),2**min(4,k) if k>=cut else 1,revise(p,k,1)]
            records.append(dict(id=i,j=j,key=key,x=x,answer=answer))
        features[period].append(dict(id=i,t=t,h=h,e=evidence,checks=checks))
        # Integrate over a separate clock partition, including every scheduled poll.
        y=int(stamp.get(i,10**30)<=h*unit)
        r=next(r for r in report['rows'] if r['id']==i)
        assert str(stop)==r['stop'] and r['y']==y
        grid=steps|set(range(t+780,t+43200,1800))
        boundaries=sorted(s*unit for s in grid if s*unit<stop)+[stop]
        error=[0]*4
        fp=[0]*4
        fn=[0]*4
        for a,b in zip(boundaries,boundaries[1:]):
            now=a//unit
            last=now-((now-780)%1800)
            p=prior[i,int(now>=t+21600)]['answer'][1]
            k=sum(s<=now for s,v in events)
            sampled=sum(s<=last for s,v in events)
            values=[p,revise(p,k,1),revise(p,k),revise(p,sampled)]
            point=next(v for v in reversed(r['timeline']) if v['at']<=now)
            assert point['by']==values and point['k']==k
            for j,q in enumerate(values):
                error[j]+=(b-a)*(q-10000*y)**2
                if q>=5000 and not y:fp[j]+=b-a
                if q<5000 and y:fn[j]+=b-a
        scores[i]=[F(v,(stop-t*unit)*10**8) for v in error]
        for j,v in enumerate(r['scores']):
            assert abs(v['loss']-float(scores[i][j]))<1e-15
            assert v['fp']==fp[j]/unit and v['fn']==fn[j]/unit
assert features==get('event106/input') and records==get('event106/records')
wire='SSGI106 '+rule+'\n'+''.join(csv(v)+'\n' for v in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
digest=sha256(wire.encode()).hexdigest()
assert wire==get('event106/opening')['wire'] and digest==get('event106/manifest')['checkpoint']
for g,stats in [('all',report['all']),*report['groups'].items()]:
    ids=list(scores) if g=='all' else [r['id'] for r in features[g]]
    for j,v in enumerate(stats['scores']):
        assert abs(v['loss']-float(mean(scores[i][j] for i in ids)))<1e-15
for f in report['families']:
    left=[v for i,v in scores.items() if i not in f['ids']]
    for j,k in [(0,'hold'),(2,'event')]:assert abs(f[k]-float(mean(v[j] for v in left)))<1e-15
def gain(m):return mean(v[0]-v[m] for v in scores.values())
changed=[i for i,v in scores.items() if v[0]!=v[2]]
assert changed==[144832] and len(report['failed'])==2
out=dict(checkpoint=digest,histories=len(train),threshold=cut,records=len(records),releases=len(scores),
         changed=changed,exactReduction=str(gain(2)),pollReduction=str(gain(3)))
Path('build/106').mkdir(parents=True,exist_ok=True)
Path('build/106/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Verified event forecasts, exposure time and losses',out)
