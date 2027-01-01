"""Exact reconstruction using independent kernels and rational loss arithmetic."""
from fractions import Fraction as F
from statistics import mean
from hashlib import sha256
from math import isqrt
from pathlib import Path
import runpy,json,sys

prior=runpy.run_path('event106/replay.py')
get,sha,csv,docs,stamp=map(prior.get,['get','sha','csv','docs','stamp'])
fixed=get('timing107/lock')
report=get('timing107/report')
diagnostic=get('timing107/diagnostic')
requests=dict(get('timing107/requests'))
old={(r['id'],r['j']):r for r in prior['old']['records']}
previous={(r['id'],r['j']):r for r in prior['records']}
traces=prior['traces']
sec=10**9
if '--inputs' in sys.argv:
    archive=get('build/87/public-filings')
    keys=get('stall89/keys')
    for i,request in requests.items():
        item=next(([j,t] for j,t,kind,_,_,_,v in archive if kind=='deploy' and
             v['replica_version_id']==docs[i]['version'] and 'subnet_record_'+v['subnet_id'] in keys),None)
        assert item==request

def gaps(rows):
    seconds=[int(v[0])//sec for v in rows]
    return [v-u for u,v in zip(seconds,seconds[1:])]

train=[]
atoms=[]
all_gaps=[]
for j,(r,p) in enumerate(zip(prior['training'],prior['train'],strict=True)):
    i=r['id']
    assert i==p['id']
    ds=gaps(traces.get(i,{}).get('stream',[]))
    all_gaps.extend(d for d in ds if d)
    delay=0 if r['self'] is None else int(r['self'])//sec+1
    code=[r['x'][1],delay,*p['code'][:2],*ds]
    train.append(dict(id=i,h=p['h'],code=code))
    if delay:atoms.append([code[0],delay-1,1+int(2*j>=len(prior['train']))])
s=sorted(all_gaps)
k=max(range(10,len(s)-9),key=lambda j:F(s[j],s[j-1]))
lo,hi=s[k-1:k+1]
cutoff=isqrt(lo*hi)
model=[[prior['cut'],cutoff,lo,hi,len(s)],*atoms]
for f,digest in fixed['source'].items():assert sha256(Path(f).read_bytes()).hexdigest()==digest
rule=sha([fixed['source'],prior['rule'],sha(train),model])
assert rule==fixed['rule'] and model==fixed['model'] and sha(train)==fixed['memory']

def area(cue,t,h,weighted=True):
    lengths=[max(0,min(t,d+3600)-max(0,d-3600))*(w*(1+2*(a==cue)) if weighted else 1)
             for a,d,w in atoms]
    return t*7200+h*sum(lengths)

def forecast(x):
    p,c,t,h,n,u,*ds=x
    groups=int(n>0)+sum(d>cutoff for d in ds)
    divisor=1 if n<prior['cut'] else 2**min(groups,4)
    by=prior['revise'](p,groups,1) if n>=prior['cut'] else p
    start=area(c,t,h)
    a=area(c,u,h)-start
    b=area(c,h,h)-start
    return [1,by,int(F(by*a,b)),groups,divisor,prior['revise'](p,n),a,b]

results={}
records=[]
inputs={'train':train}
for group in ['fresh','replay']:
    inputs[group]=[]
    for f in prior['features'][group]:
        i,t,h=f['id'],f['t'],f['h']
        checks=[]
        row=next(r for r in report['rows'] if r['id']==i)
        trace=next(r for r in diagnostic['rows'] if r['id']==i)
        stop=min((t+43200)*sec,stamp.get(i,10**30))
        hit=stamp.get(i,10**30)
        by=int(hit<=h*sec)
        assert row['y']==by
        if by:assert int(row['arrival'])==hit
        scores=[]
        loss=[0,0]
        fp=[0,0]
        fn=[0,0]
        cross=None
        for j,v in enumerate(f['checks']):
            oldrec=old[i,v['step']]
            prev=previous[i,j]
            p,q=oldrec['answer'][1:3]
            c=oldrec['x'][0]
            dt=v['asOf']-t
            H=h-t
            u=86400+21600*v['step']
            x=[p,c,dt,H,len(v['seen']),u,*gaps(v['seen'])]
            check=dict(id=i,j=j,asOf=v['asOf'],step=v['step'],previous=prev['key'],scheduled=oldrec['key'],q=q,by=prev['answer'][1],x=x)
            checks.append(check)
            key=f'{i}/{j}/'+sha([rule,t,h,f['e'],check])
            ans=forecast(x)
            assert ans[5]==prev['answer'][1]
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            end=f['checks'][j+1]['asOf']*sec if j+1<len(f['checks']) else stop
            span=end-v['asOf']*sec
            for a,y in enumerate([ans[5],ans[1]]):
                loss[a]+=span*(y-10000*by)**2
                if y>=5000 and not by:fp[a]+=span
                if y<5000 and by:fn[a]+=span
            def clock(s):return forecast([p,c,s,H,x[4],86400,*x[6:]])[2]
            if cross is None:
                last=(end-1)//sec-t
                if clock(last)<5000:
                    a,b=dt,last
                    while a<b:
                        mid=(a+b)//2
                        if clock(mid)>=5000:a=mid+1
                        else:b=mid
                    cross=a
            if dt!=21600*v['step']:continue
            totals=[0]*4
            for hour in range(1,49):
                target=dt+hour*3600
                label=int(hit<(t+target)*sec)
                def interval(a,b,weighted=True):return area(c,b,H,weighted)-area(c,a,H,weighted)
                def interp(length):
                    if target<=u:return q*length(dt,target)//length(dt,u)
                    return q+(p-q)*length(u,target)//length(u,H)
                estimates=[interp(lambda a,b:b-a),interp(interval),
                           ans[1]*interval(dt,target,False)//interval(dt,H,False),
                           ans[1]*interval(dt,target)//interval(dt,H)]
                err=[(val-10000*label)**2 for val in estimates]
                if hour==24:
                    nextday=err
                    a=row['anchors'][len(scores)]
                    assert a['j']==j and a['y']==label and a['next']==estimates
                for z,e in enumerate(err):totals[z]+=e
            assert totals==a['tot']
            scores.append((nextday,totals))
        inputs[group].append(dict(id=i,t=t,h=h,e=f['e'],checks=checks))
        assert row['cross']==cross
        assert trace['cross']==(cross or None)
        assert trace['requested']==(requests[i][0] if cross and requests[i] and requests[i][1]<t+cross else None)
        for j,r in enumerate(row['deadline']):
            assert abs(r['loss']-float(F(loss[j],(stop-t*sec)*10**8)))<1e-15
            assert r['fp']==fp[j]/sec and r['fn']==fn[j]/sec
        results[i]=[[mean(F(s[k][j],den) for s in scores) for j in range(4)] for k,den in enumerate([10**8,48*10**8])]
assert inputs==get('timing107/input') and records==get('timing107/records')
wire='SSGI107 '+rule+'\n'+''.join(csv(v)+'\n' for v in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
digest=sha256(wire.encode()).hexdigest()
assert wire==get('timing107/opening')['wire'] and digest==get('timing107/manifest')['checkpoint']
def score(k,j,ids=results):return mean(results[i][k][j] for i in ids)
for g,part in [('all',report['all']),('without',report['without']),*report['groups'].items()]:
    ids=list(results) if g in ('all','without') else [r['id'] for r in inputs[g]]
    if g=='without':ids.remove(144468)
    for j,r in enumerate(part['scores']):
        for k,label in enumerate(('day','twoDays')):assert abs(r[label]-float(score(k,j,ids)))<1e-15
for family in report['families']:
    ids=set(results)-set(family['ids'])
    for j,name in [(0,'old'),(3,'current')]:assert abs(family[name]-float(score(0,j,ids)))<1e-15
assert len(report['failed'])==4 and not report['flips']
out=dict(checkpoint=digest,histories=len(train),observed=len(atoms),gaps=len(s),boundary=cutoff,
         records=len(records),hourly=48*report['all']['checks'],nextDayGain=str(score(0,0)-score(0,3)),
         anchoredGain=str(score(1,1)-score(1,3)))
Path('build/107').mkdir(parents=True,exist_ok=True)
Path('build/107/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Reproduced the curves, outputs, timing losses and group adjustment',out)
