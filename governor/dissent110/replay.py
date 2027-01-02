"""Rebuild training, forecasts and scores directly from the prior Python replay."""
from fractions import Fraction as F
from hashlib import sha256
from pathlib import Path
from statistics import mean
import json,runpy

prev=runpy.run_path('recall109/replay.py')
get,sha,csv,stamp,base,archive0=[prev[k] for k in ('get','sha','csv','stamp','model','inputs')]
fixed,report,opening=[get('dissent110/'+k) for k in ('lock','report','opening')]
lookup={(r['id'],r['j']):r for r in prev['records']}
def side(p):return int(p>=5000)
def truth(x):return int(stamp.get(x[13],10**30)<(x[14]+86400)*10**9)
def active(x):return x[1] in (0,21600)
bank=[]
def rebuild(f):
    out={**f,'checks':[]}
    for j,c in enumerate(f['checks']):
        r=lookup[f['id'],j]
        x=r['x']+[f['id'],c['asOf']]
        if active(x):
            assert x[14]+86400==c['until']
            bank.append(x+[truth(x)])
        out['checks'].append(dict(id=f['id'],j=j,asOf=c['asOf'],until=c['until'],previous=r['key'],x=x))
    return out
frames={g:list(map(rebuild,archive0[g])) for g in ('fresh','replay')}
bank.sort(key=lambda x:(x[14],x[13]))
train=archive0['train']
inputs=dict(train=train,archive=bank,**frames)
assert inputs==get('dissent110/input')
def dissent(a):
    counts=[a[i:i+6] for i in range(10,len(a),6)]
    votes=[i for i,v in enumerate(counts) if v[-1]]
    minority=0<len(votes)<=len(counts)//2
    b=counts[0][4]
    if minority and votes[0] and a[4]!=2:
        m,_,_,_,local,_=counts[votes[0]]
        if (local-b)*(1-2*side(a[3]))>0:
            return minority,m,local
    return minority,0,b
def learn(original):
    lessons=[]
    for z in bank:
        a=prev['predict'](original,z[:13])
        mask=dissent(a)[1]
        lessons.append([z[13],z[14]+86400,z[0],z[1],z[3],z[6],mask,z[15]])
    return [[len(original)],*original,*lessons]
model=learn(base)
assert model==fixed['model']
for name,h in fixed['source'].items():assert sha256(Path(name).read_bytes()).hexdigest()==h
memory=sha([train,bank])
rule=sha([fixed['source'],prev['rule'],memory,model])
assert rule==fixed['rule'] and memory==fixed['memory'] and fixed['phase109']==prev['rule']

def predict(model,x,omit=None,delay=0,tolerance=25,band=1000,mode='both'):
    cue,t,cap,p,floor,known,k=x[:7]
    cut=model[0][0]+1
    a=prev['predict'](model[1:cut],x[:13])
    minority,m,loc=dissent(a)
    past=[r for r in model[cut:] if r[0] not in (omit,x[13]) and r[1]+86400*delay<x[14] and
           (r[2],r[3],side(r[4]))==(cue,t,side(p))]
    def errors(rows):return sum(r[-1]!=side(p) for r in rows)
    trials=[r for r in past if m and r[-2]==m]
    near=[r for r in past if F(abs(k-r[5]),max(1,k,r[5]))<=F(tolerance,100)]
    matches=[r for r in near if abs(p-r[4])<=band]
    n=len(matches)
    b=errors(matches)
    rate=(2*p+sum(r[-1]*10000 for r in matches))//(n+2)
    trigger=int(minority)+2*int(errors(near)>0)
    if not active(x):trigger=5
    elif a[4]==2:trigger=4
    weight=F(1,2) if mode=='fixedTrust' else F(1+errors(trials),2+len(trials))
    e=int(abs(loc-a[14])*weight) if mode!='memory' and trigger<4 else 0
    direction=1-2*side(p)
    h=max(0,direction*(rate-p)) if mode!='specialist' and trigger<4 and n>=2 and b else 0
    def move(d):return sorted([floor,p+direction*min(d,2500),cap])[1]
    candidate=move(max(e,h))
    allowed=b>=2 and F(b,n)>F(1,2) and side(move(h))!=side(p)
    veto=side(candidate)!=side(p) and not allowed
    q=(4999+side(p)) if veto else candidate
    return [1,cap,q,p,trigger,m,errors(trials),len(trials),len(near),errors(near),n,b,rate,e,h,
            candidate,int(veto),a[14],loc,a[2],a[5],a[6]]

records=[]
cases=[]
for f in frames['fresh']+frames['replay']:
    for c in f['checks']:
        i,j,x=c['id'],c['j'],c['x']
        a=predict(model,x)
        key=f'{i}/{j}/'+sha([rule,f['t'],f['h'],f['e'],c])
        records.append(dict(id=i,j=j,key=key,x=x,answer=a))
        if active(x):cases.append((x,j,truth(x),a))
assert records==get('dissent110/records')
wire='SSGI110 '+rule+'\n'+''.join(csv(r)+'\n' for r in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
checkpoint=sha256(wire.encode()).hexdigest()
assert checkpoint==get('dissent110/manifest')['checkpoint'] and wire==opening['wire']
def check(part,estimates,result):
    by={}
    details=dict(fp=0,fn=0,fixes=0,harms=0,better=0,worse=0,checks=len(part))
    for (x,_,y,a),q in zip(part,estimates,strict=True):
        p=x[3]
        by.setdefault(x[13],[]).append((F(q,10000)-y)**2)
        details['fp']+=side(q)>y
        details['fn']+=side(q)<y
        details['fixes']+=side(q)==y!=side(p)
        details['harms']+=side(q)!=y==side(p)
        details['better']+=abs(q-10000*y)<abs(p-10000*y)
        details['worse']+=abs(q-10000*y)>abs(p-10000*y)
    details['releases']=len(by)
    loss=mean(map(mean,by.values()))
    assert abs(float(loss)-result['loss'])<1e-14
    for k,v in details.items():assert result[k]==v
    return loss
def flagged(a):return a[4] in (1,2,3)
def review(part,rows):
    selected=[c for c,a in zip(part,rows,strict=True) if flagged(a)]
    caught=sum(side(x[3])!=y for x,j,y,a in selected)
    return len(selected),caught,len({x[13] for x,j,y,a in selected})
def scores(part,result):
    for key,i in [('baseline',3),('phase109',19),('phase110',2)]:
        loss=check(part,[a[i] for x,j,y,a in part],result[key])
    n,c,k=review(part,[r[-1] for r in part])
    remain=result['baseline']['fp']+result['baseline']['fn']-c
    assert result['review']==dict(flagged=n,caught=c,correct=n-c,releases=k,requests=0,
                                   optimistic=[float(remain+F(n*p,100)) for p in (10,25,50)])
    return loss
loss=scores(cases,report['all'])
for g in frames:
    scores([c for c in cases if c[0][13] in {f['id'] for f in frames[g]}],report['groups'][g])
for family in report['families']:
    scores([c for c in cases if c[0][13] in family['ids']],family)
def trial(m,item,**opts):
    rows=[predict(m,x,**opts) for x,j,y,a in cases]
    check(cases,[a[2] for a in rows],item)
    assert review(cases,rows)[:2]==(item['flagged'],item['caught'])
    return rows
for key in ('specialist','memory','fixedTrust'):trial(model,report['comparisons'][key],mode=key)
check(cases,[a[3] if not flagged(a) else 4999 if a[3]==5000 else 10000-a[3] for *_,a in cases],
      report['comparisons']['blind'])
omissions={item['id']:trial(model,item,omit=item['id']) for item in report['omissions']}
assert set(omissions)=={r[13] for r in bank}
stable=[]
for i,(x,j,y,a) in enumerate(cases):
    if side(a[2])!=side(a[3]):
        ids=[k for k,v in omissions.items() if side(v[i][2])==side(a[3])]
        assert ids==next(r['lostWithout'] for r in report['reversals'] if (r['id'],r['j'])==(x[13],j))
        stable.append(a[3] if ids else a[2])
    else:stable.append(a[2])
check(cases,stable,report['comparisons']['stable'])
for key,items in report['sweeps'].items():
    for item in items:trial(model,item,**{key:item['value']})
for j,item in enumerate(report['refits']):
    assert train[j]['id']==item['id']
    reduced=prev['rows'][:j]+prev['rows'][j+1:]
    trial(learn(prev['fit'](reduced)),item)
assert len(report['refits'])==52 and len(omissions)==23 and not report['promote'] and not report['voting']
result=dict(checkpoint=checkpoint,records=len(records),loss=str(loss),memory=len(omissions),refits=len(report['refits']))
Path('build/110').mkdir(exist_ok=True,parents=True)
Path('build/110/independent.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print('Independently rebuilt both sources, all forecasts, stress tests and scores',result)
