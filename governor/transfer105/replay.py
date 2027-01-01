"""Independent, exact reconstruction from individual training observations."""
import hashlib, json, runpy, sys
from datetime import datetime, timezone
from fractions import Fraction as F
from statistics import mean
from pathlib import Path

old=runpy.run_path('joint104/replay.py')
get,sha,docs,prev=map(old.get,['get','sha','docs','prev'])
fixed=get('transfer105/lock')
report=get('transfer105/report')
pairs=prev['old']['train']

def lessons(pool):
    ids={v['id'] for v in pool}
    components=prev['groups']({a['id']:prev['revisions'](a['e']) for a in pairs if a['id'] in ids})
    months,families,out=[],[],[]
    for v in pool:
        i=v['id']
        month=datetime.fromtimestamp(docs[i]['filed'],tz=timezone.utc).strftime('%Y-%m')
        name=next(('pair-'+str(j+1) for j,c in enumerate(components) if i in c),'single-'+str(i))
        if month not in months:months.append(month)
        if name not in families:families.append(name)
        out.append(dict(id=i,t=v['t'],h=v['h'],month=month,family=name,
                        code=v['code']+[months.index(month)+1,families.index(name)+1]))
    return out

def folds(train,c,l,j,mode='both'):
    cell=[r['code'] for r in train if r['code'][:2]==[c,l] and r['code'][2+j]!=3]
    blocks={0}
    for x in cell:
        if mode!='family':blocks.add(x[8])
        if mode!='month':blocks.add(52+x[9])
    return [(k,[x[j+2] for x in cell if k not in (x[8],52+x[9])]) for k in sorted(blocks)]

def pack(f):
    a=[]
    for k,states in f:
        if k:a.append(k)
        a.extend([states.count(2),len(states)-states.count(0),len(states)])
    return a

train=lessons(old['train'])
model=[pack(folds(train,c,l,j)) for c in range(4) for l in range(2) for j in range(6)]
assert model==fixed['model'] and sha(train)==fixed['memory']
for path,expected in fixed['source'].items():
    assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==expected
rule=sha([fixed['source'],old['rule'],sha(train),model])
assert rule==fixed['rule'] and old['rule']==fixed['phase104']

def loss(d,t,y,z):
    b=d-10000*y
    a=t-10000*z
    return [a*a+b*b+(b-a)**2,b*b,a*a]

def forecast(train,x,mode='both'):
    c,l,j,p,q,a,b=x
    samples=folds(train,c,l,j,mode)
    states=samples[0][1]
    weights=[8*F(u,10000)+states.count(k) for u,k in [(p-q,1),(q,2),(10000-p,0)]]
    P=int(10000*(1-weights[2]/sum(weights)))
    Q=int(10000*weights[1]/sum(weights))
    def scale(v):return int(v*F(8+b,8+b+a))
    ok=all(values for _,values in samples)
    best=(F(0),0,0,0,len(states),p,q)
    candidates=[]
    for k in range(9):
        d,t=p+(P-p)*k//8,q+(Q-q)*k//8
        candidates.append(scale(d))
        if not k or not ok:continue
        gains=[]
        for block,values in samples:
            def delta(v):
                y,z=int(v!=0),int(v==2)
                return [i-j for i,j in zip(loss(p,q,y,z),loss(d,t,y,z))]
            joint,deadline,next_day=map(sum,zip(*(delta(v) for v in values)))
            if deadline<0 or next_day<0 or joint<=0:break
            gains.append((F(joint,len(values)),block,joint,len(values)))
        else:
            low,code,total,n=min(gains)
            if low>best[0]:best=low,k,code,total,n,d,t
    _,k,block,total,n,d,t=best
    why=3 if k==8 else 2 if k else int(ok)
    D,T=scale(d),scale(t)
    return [1,D,T,D-T,10000-D,k,total,n,block,why,len(samples),scale(P),scale(Q),scale(p),scale(q),d,t],candidates

prior={(r['id'],r['j']):r for r in old['records']}
inputs={'train':train}
records,rows,limits,flips=[],[],[],[]
for g in ['fresh','replay']:
    inputs[g]=[]
    for f in old['inputs'][g]:
        i=f['id']
        earlier=next(r for r in old['rows'] if r['id']==i)
        checks=[];tests=[]
        for j,c in enumerate(f['checks']):
            prev_record=prior[i,j]
            x=c['x']
            v=dict(id=i,j=j,asOf=c['asOf'],previous=prev_record['key'],x=x)
            checks.append(v)
            key=f'{i}/{j}/'+sha([rule,f['t'],f['h'],f['e'],v])
            ans,options=forecast(train,x)
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            alternatives=[forecast(train,x,mode)[0] for mode in ('month','family')]+[ans]
            by=[x[3],ans[13],ans[11]]+[r[1] for r in alternatives]
            nxt=[x[4],ans[14],ans[12]]+[r[2] for r in alternatives]
            y,z=earlier['y'],earlier['tests'][j]['tomorrow']
            if (by[-1]>=5000)!=y:
                limits.append(dict(id=i,j=j,y=y,min=min(options),max=max(options),reachable=any((p>=5000)==y for p in options)))
            for m,X,Y in [('by',by,y),('next',nxt,z)]:
                for q,n in [(0,'phase103'),(2,'phase104')]:
                    if (X[q]>=5000)!=(X[-1]>=5000):
                        flips.append({'id':i,'j':j,'metric':m,'against':n,'from':X[q],'to':X[-1],'y':Y})
            tests.append(dict(j=j,by=by,next=nxt,tomorrow=z,k=ans[5]))
        inputs[g].append({**f,'checks':checks})
        rows.append(dict(id=i,role=earlier['role'],y=earlier['y'],tests=tests))
assert inputs==get('transfer105/input') and records==get('transfer105/records')
assert rows==report['rows'] and limits==report['limits'] and flips==report['flips']
assert report['weights']==[[r['answer'][5] for r in records].count(i) for i in range(9)]
csv=prev['csv']
wire='SSGI105 '+rule+'\n'+''.join(csv(v)+'\n' for v in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
digest=hashlib.sha256(wire.encode()).hexdigest()
assert wire==get('transfer105/opening')['wire'] and digest==get('transfer105/manifest')['checkpoint']

def metrics(r,k):
    errors=[loss(t['by'][k],t['next'][k],r['y'],t['tomorrow']) for t in r['tests']]
    return [F(sum(c),len(errors)*10**8) for c in zip(*errors)]
def score(part,k):return list(map(mean,zip(*(metrics(r,k) for r in part))))
def verify(part,summary):
    assert len(part)==summary['n'] and sum(len(r['tests']) for r in part)==summary['checks']
    for k,s in enumerate(summary['scores']):
        for m,x in zip(['joint','by','next'],score(part,k)):prev['check'](s[m],x)
        for j,t in [(0,'first'),(2,'hour12')]:
            for y,n in enumerate(['falseAlarms','misses']):
                assert [r['id'] for r in part if len(r['tests'])>j and r['y']==y and
                        (r['tests'][j]['by'][k]>=5000)!=y]==s[t][n]
verify(rows,report['all'])
for k,s in report['groups'].items():verify([v for v in rows if v['id'] in {a['id'] for a in inputs[k]}],s)
assert [v['ids'] for v in report['families']]==[g['ids'] for g in old['report']['families']]
for g in [*report['families'],report['withoutBoth']]:
    part=[r for r in rows if r['id'] not in g['ids']]
    for k,n in [(0,'baseline'),(2,'phase104'),(5,'joint')]:prev['check'](g[n],score(part,k)[0])
assert report['failed']==['evaluation family'] and report['status']=='reject' and not report['promote']
assert any(v['baseline']<v['joint'] for v in report['families'])

# Separate time-ordered proxy. Rebuild timing evidence for each cutoff.
proxy=get('transfer105/rolling')
prior_lessons=get('adaptive99/input')['training']['lessons']
timeline=[]
for v in old['train']:
    pool=[a for a in old['train'] if a['h']<v['t']]
    if len(pool)<8:continue
    model_rows=lessons(pool)
    tests=[]
    for i,j,c,l,seen,y,z,*X in prior_lessons:
        if i!=v['id']:continue
        p,q=sum(X[::2])//4,sum(X[1::2])//4
        a,_=forecast(model_rows,[c,l,j,p,q,0,0])
        tests.append(dict(j=j,by=[p,a[11],a[1]],next=[q,a[12],a[2]],tomorrow=z,k=a[5]))
    timeline.append(dict(id=v['id'],y=int(v['code'][2]!=0),tests=tests))
    assert proxy['evidence'][len(timeline)-1]==dict(id=v['id'],mature=[r['id'] for r in pool])
assert timeline==proxy['rows']
verify(timeline,proxy['all'])
trace=get('transfer105/trace')
for v,r in zip(trace['delta'],rows,strict=True):
    assert v['id']==r['id']
    for m,k in [('vs103',0),('vs104',2)]:assert v[m]==(metrics(r,k)[0]-metrics(r,5)[0])*6000000000
out=dict(checkpoint=digest,checks=len(records),releases=len(rows),proxyReleases=len(timeline),
         proxyChecks=sum(len(r['tests']) for r in timeline),exactJointGain=str(score(rows,2)[0]-score(rows,5)[0]))
Path('build/105').mkdir(exist_ok=True,parents=True)
Path('build/105/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Independent Phase 105 replay passed',out)

# Validate the post-score event trace separately from the sealed forecasts.
paths=get('transfer105/paths')
samples=[*get('survival98/training'),*get('survival98/input')['fresh'],*get('survival98/input')['replay']]
assert [r['id'] for r in paths]==[v['id'] for v in samples if v.get('t') and not v['x'][1]]
if '--inputs' in sys.argv:
    states={s['key']:(s['state'] or {}).get('revision') for s in get('build/78/seeds')['seeds']}
    events=[]
    for w in get('build/78/writes'):
        if w['key'] not in states:continue
        before=states[w['key']]
        after=(w['state'] or {}).get('revision')
        if before and after and before!=after:events.append([w['ns'],w['v'],w['key'],after])
        states[w['key']]=after
for row in paths:
    parent=docs[row['id']]
    tick=row['t']
    peers=next(a['peers'] for a in samples if a['id']==row['id'])
    assert row['children']==[k for k in peers if docs[k]['base']==parent['version'] and docs[k]['filed']<tick]
    if '--inputs' in sys.argv:
        revisions={parent['version'],*(docs[k]['version'] for k in row['children'])}
        assert row['stream']==[e for e in events if e[3] in revisions and tick*10**9<=int(e[0])<(tick+43200)*10**9]
assert trace['maxChildren']==max(len(a['children']) for a in paths if a['training'])==1
event=next(a for a in paths if a['id']==trace['release'])
assert event['children']==trace['children']==[144830,144831]
stamps=[a for a in event['stream'] if int(a[0])<(event['t']+28800)*10**9]
assert len({a[2] for a in stamps})==trace['byHourEight']==4
assert all(a[3]==docs[144830]['version'] and int(a[0])>(event['t']+25200)*10**9 for a in stamps)
assert trace['secondsBeforeNext']==((event['t']+43200)*10**9-int(stamps[-1][0]))//10**9
weak=trace['weakGroup']
losses=[a for a in trace['delta'] if a['id'] not in next(q['ids'] for q in report['families'] if q['joint']>=q['baseline'])]
assert [v['id'] for v in losses if v['vs103']<0]==[weak['id']]==[144468]
assert sum(v['vs103'] for v in losses)==weak['net']
assert sum(v['vs103'] for v in losses if v['id']!=weak['id'])==weak['without']>0
print('Reproduced the event timeline and connected group attribution.')
