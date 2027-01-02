"""Independent chronological replay with integer counts and rational scoring."""
from fractions import Fraction as F
from hashlib import sha256
from itertools import combinations
from pathlib import Path
from statistics import mean
import json, runpy

prior=runpy.run_path('mix108/replay.py')
get,sha,csv,docs,stamp=map(prior.get,['get','sha','csv','docs','stamp'])
fixed=get('recall109/lock')
report=get('recall109/report')
scores=get('stall89/scores')
root=get('select88/basis')['root']
up={(r['id'],r['j']):r for r in prior['records']}
def body(i):
    d=docs[i]
    return [d['components'],d['commits'],scores[str(i)],*d['counts']]

train=[]
for r in prior['train']:
    t,h,c,delay=r['code'][:4]
    i=r['id']
    train.append(dict(id=i,hash=docs[i]['hash'],code=[t,h,delay,c,*body(i)]))
split=train[34]['code'][0]
rows=[v['code'] for v in train]
parents=[1,2,4,8]
def gap(a,b):
    return 10000*abs(a-b)//max(1,a,b)
def dist(x,r,m):
    dims=[gap(x[6],r[4]),gap(x[7],r[5]),abs(x[8]-r[6]),
          sum(map(gap,x[9:],r[7:]))//4]
    return sum(v for k,v in zip(parents,dims) if k&m)
def pending(pool,x):
    return [r for r in pool if r[3]==x[0] and (not r[2] or r[2]-1>=x[1])]
def expert(pool,x,m):
    neighbors=sorted((dist(x,r,m),r[2]) for r in pool)
    near=[v for d,v in neighbors if len(neighbors)<=5 or d<=neighbors[4][0]]
    n=len(near)
    y=sum(0<v<=(108000 if x[1]>=21600 else 86400) for v in near)
    bad=y if x[3]<5000 else n-y
    sign=int(n>=4 and bad>0 and F(bad-1,n-1)>=F(1,4))
    return [m,n,y,bad,(y+1)*10000//(n+2),sign]

def select(history,t):
    stages=[[],[]]
    for t0,h,d,c,*traits in history:
        if d and d<=t:continue
        if t0<split<=h:continue
        x=[c,t,0,0,0,47,*traits]
        pool=pending([r for r in history if r[1]<t0],x)
        if len(pool)<5:continue
        y=int(0<d<=86400+t)*10000
        stages[int(t0>=split)].append((pool,x,y))
    def losses(cases,m):
        return [(expert(pool,x,m)[4]-y)**2 for pool,x,y in cases]
    early,late=stages
    first=sorted((sum(losses(early,m)),m) for m in parents)
    masks=parents+[a|b for a,b in combinations([m for _,m in first[:3]],2)]
    baseline=losses(late,0)
    attempts=[]
    for m in masks:
        errors=losses(late,m)
        gains=[v-u for v,u in zip(baseline,errors)]
        attempts.append((sum(errors),m,max([0]+gains)))
    winning=[]
    for _,m,_ in sorted(attempts):
        errors=losses(late,m)
        if len(late)>=4 and sum(errors)<sum(baseline) and all(
           sum(errors)-a<sum(baseline)-b for a,b in zip(errors,baseline)):
            winning.append(m)
    return [min(len(winning),2),*(winning+[0,0])[:2],len(early),len(late),sum(baseline),
            *(w for l,m in first for w in (m,l)),*(w for l,m,g in sorted(attempts) for w in (m,l,g))]
def fit(history):
    return [select(history,0),select(history,21600),*history]
def predict(model,x):
    _,t,p,q,floor,known,components,*_=x
    meta=model[int(t>=21600)]
    pool=pending(model[2:],x)
    team=[expert(pool,x,m) for m in [0,*meta[1:meta[0]+1]]]
    votes=sum(v[5] for v in team)
    avg=sum(v[4] for v in team)//len(team)
    action=2 if min(components,known)==0 or len(pool)<4 else int(F(votes,len(team))>F(1,2))
    value=sorted([floor,p,(3*q+avg)//4])[1] if action==1 else q
    return [1,p,value,q,action,len(team),votes,len(pool),team[0][3],avg,*sum(team,[])]
model=fit(rows)
assert model==fixed['model']
for name,digest in fixed['source'].items():assert sha256(Path(name).read_bytes()).hexdigest()==digest
rule=sha([fixed['source'],prior['rule'],sha(train),model])
assert rule==fixed['rule'] and sha(train)==fixed['memory']
inputs=dict(train=train)
records=[]
anchors=[]
for g in ('fresh','replay'):
    inputs[g]=[]
    for f in prior['inputs'][g]:
        i,t,h=f['id'],f['t'],f['h']
        assert max(r[1] for r in rows)<t
        e=dict(hash=docs[i]['hash'],trace=sha([root,docs[i]['hash'],scores[str(i)]]))
        checks=[]
        for j,c in enumerate(f['checks']):
            r=up[i,j]
            a=r['answer']
            x=[r['x'][0],c['asOf']-t,a[1],a[2],a[10]*a[4],47-r['x'][8],*body(i)]
            v=dict(id=i,j=j,asOf=c['asOf'],until=c['until'],previous=r['key'],x=x)
            checks.append(v)
            key=f'{i}/{j}/'+sha([rule,t,h,e,v])
            ans=predict(model,x)
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            if x[1] in [0,21600]:
                y=int(stamp.get(i,10**30)<c['until']*10**9)
                anchors.append((x,y,ans))
        inputs[g].append(dict(id=i,t=t,h=h,e=e,checks=checks))
assert inputs==get('recall109/input') and records==get('recall109/records')
wire='SSGI109 '+rule+'\n'+''.join(csv(r)+'\n' for r in model)
wire+=''.join(r['key']+' '+csv(r['x'])+' '+csv(r['answer'])+'\n' for r in records)
checkpoint=sha256(wire.encode()).hexdigest()
assert checkpoint==get('recall109/manifest')['checkpoint'] and wire==get('recall109/opening')['wire']
def review(m):
    estimates=[(x,y,predict(m,x)) for x,y,_ in anchors]
    errors=sum((x[3]>=5000)!=y for x,y,_ in estimates)
    flagged=[(x,y) for x,y,a in estimates if a[4]]
    caught=sum((x[3]>=5000)!=y for x,y in flagged)
    loss=mean((F(a[2],10000)-y)**2 for x,y,a in estimates)
    return loss,len(flagged),caught,errors-caught+F(len(flagged),4)
loss,flagged,caught,cost=review(model)
assert abs(float(loss)-report['all']['after']['loss'])<1e-15
assert (flagged,caught,cost)==tuple(report['all']['team'][v] for v in ['flagged','caught','cost'])
for j,item in enumerate(report['refits']):
    assert item['id']==train[j]['id']
    m=fit(rows[:j]+rows[j+1:])
    assert [v[:3] for v in m[:2]]==item['teams']
    l,n,k,c=review(m)
    assert abs(float(l)-item['loss'])<1e-15 and (n,k,c)==(item['flagged'],item['caught'],item['cost'])
assert report['failed'] and not report['voting'] and not report['promote']
out=dict(checkpoint=checkpoint,records=len(records),checks=len(anchors),deletions=len(rows),
         loss=str(loss),cost=str(cost),flagged=flagged,caught=caught)
Path('build/109').mkdir(exist_ok=True,parents=True)
Path('build/109/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Verified both teams, 52 refits and the exact replay',out)
