"""Independent fit, evidence reconstruction, release scoring and receipt validation."""
from pathlib import Path
from statistics import mean
from hashlib import sha256
import math,json
import numpy as np

if not __debug__:
    raise RuntimeError('Assertions required')
def load(s):
    return json.loads(Path(s+'.json').read_bytes())
def encode(x):
    return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def digest(x):
    return sha256(encode(x).encode()).hexdigest()
def indexed(rows):
    return {r['id']:r for r in rows}

docs=indexed(load('forecast87/notes')['list'])
pool=indexed(load('survival98/training'))
inp=load('survival98/input')
origins=indexed(inp['fresh']+inp['replay'])
prior=load('bounded100/report')['rows']
prior_lock=load('bounded100/lock')
policy=indexed(prior_lock['rows'])
cpu=indexed(load('evidence101/native'))
model=load('evidence101/lock')
chain=load('evidence101/opening')['wire']
hours=[0,6,12,24,48,72]

def earlier(delay,j):
    return delay is not None and int(delay)<hours[j]*3600*10**9
def reference(i):
    return [docs[i][k] for k in ('id','version','base','filed','hash')]
def lineage(i):
    return set(reference(i)[1:3])-{''}
def role(r):
    _,v,b,*_=reference(r['id'])
    family=[]
    for p in r['peers']:
        assert docs[p]['filed']<r['t'] and lineage(p)&lineage(r['id'])
        link='parent' if docs[p]['version']==b else 'child' if docs[p]['base']==v else 'sibling'
        family.append([link,*reference(p)])
    types={a[0] for a in family}
    return family,int('parent' in types)-int('child' in types)
def features(r,j,seen,by,tomorrow,limits):
    i=r['id']
    family,direction=role(r)
    cases=[]
    for key,a in pool.items():
        close=a['t']+((21-a['x'][2])*24+7)*3600
        if close>=r['t'] or a['x'][1]!=r['x'][1] or earlier(a['self'],j) or lineage(i)&lineage(key):
            continue
        priority=2*int(docs[i]['text']==docs[key]['text'])+int(role(a)[1]==direction)
        cases.append([priority,a['t'],key,close,int(a['self'] is not None),docs[key]['hash']])
    mem=sorted(cases,reverse=True)[:5]
    tally=sum(2*v[4]-1 for v in mem)
    sign=int(tally>0)-int(tally<0) if len(mem)>1 else 0
    flag=int(docs[i]['counts'][3]>0)
    return [j,by,tomorrow,min(limits),max(limits),direction+1,2*seen if family else 1,sign+1,flag],dict(
        peers=family,role=direction,memory=mem,vote=sign,flag=flag)
def adjust(x,m):
    j,p,q,low,high,a,b,c,d=x
    if not j or not low<5000<=high:
        return [1,p,q]
    delta=m['unit']*sum(v*w for v,w in zip([1,a-1,b-1,c-1,d],m['w'],strict=True))
    left=max(q,p-490,min(low,p))
    right=min(p+490,max(p,high))
    return [1,sorted([left,p+delta,right])[1],q]

lessons=[]
for i,j,_,_,seen,y,z,*v in load('adaptive99/input')['training']['lessons']:
    deadline,day=v[::2],v[1::2]
    if not j or not min(deadline)<5000<=max(deadline):
        continue
    assert y==int(pool[i]['self'] is not None) and seen==earlier(pool[i]['peer'],j)
    x,context=features(pool[i],j,seen,sum(deadline)//4,sum(day)//4,deadline)
    lessons.append([y,*x])
assert lessons==model['data']['lessons']
# Vectorized global enumeration. Each candidate faces all four erasures plus the clean view.
def fit(k,robust):
    d=np.array(lessons,dtype=np.int64)
    y,j,p,q,low,high,a,b,c,f=d.T
    vec=np.column_stack((np.ones_like(y),a-1,b-1,c-1,f))
    erasures=np.repeat(vec[None,:,:],5,axis=0)
    for i in range(1,5):
        erasures[i,:,i]=0
    left=np.maximum.reduce((q,p-490,np.minimum(low,p)))
    right=np.minimum(p+490,np.maximum(p,high))
    n=2*k+1
    best=None
    for start in range(0,n**5,4096):
        indices=np.arange(start,min(n**5,start+4096))
        weights=np.array(np.unravel_index(indices,(n,)*5)).T-k
        delta=((weights@erasures.reshape(-1,5).T)*(490//k)).reshape(len(weights),5,-1)
        loss=(np.clip(p+delta,left,right)-10000*y)**2
        clean=loss[:,0,:].sum(axis=1)
        worst=loss.max(axis=1).sum(axis=1)
        total=clean+worst if robust else clean
        norms=np.abs(weights).sum(axis=1)
        a=int(np.lexsort((indices,norms,total))[0])
        best=min(v for v in [best,(int(total[a]),int(norms[a]),weights[a].tolist(),int(clean[a]),int(worst[a]))] if v)
    cost,norm,w,clean,worst=best
    return dict(w=w,unit=490//k,norm=norm,clean=clean,worst=worst,cost=cost,search=n**5)

heads=dict(robust=fit(1,True),nominal=fit(1,False),four=fit(7,True))
assert heads==model['trained']
m=heads['robust']
def csv(x):
    return ','.join(map(str,x))
wire='SSGI101 '+model['rule']+' '+csv([w+1 for w in m['w']])+f" {m['clean']} {m['worst']}\n"
records=[]
errors={}
hour12={}
for row in prior:
    i=row['id']
    origin=origins[i]
    errors[i]=[]
    assert [v['j'] for v in row['rows']]==[j for j in range(6) if not earlier(row['self'],j)]
    for v in row['rows']:
        j=v['j']
        t=origin['t']
        at=t+hours[j]*3600
        arrival=row['peer'] if earlier(row['peer'],j) else None
        seen=int(arrival is not None)
        x,context=features(origin,j,seen,*v['value'],v['cols'][0])
        input_row=row['x']+[j,seen]+row['indices']+row['ticks']+[row['radius']]
        ev=dict(filing=reference(i),excerpt=digest(docs[i]['text']),decoder=load('select88/basis')['root'],
                trace=cpu[i]['bytes'],origin=t,asOf=at,peer=arrival,context=context,phase100=prior_lock['rule'],
                upstream=policy[i]['policy'],state=[row[k] for k in ('closed','settled','reserved','allowance')],
                input=input_row,experts=v['cols'][0])
        key=f"{i}/{j}/"+digest([model['rule'],ev])
        answers=[adjust(x,h) for h in heads.values()]
        wire+=key+' '+csv(x)+' '+csv(answers[0])+'\n'
        records.append(dict(key=key,id=i,j=j,asOf=at,evidence=ev,x=x,disputed=bool(j and x[3]<5000<=x[4]),answers=answers))
        ps=[v['equal'][0],v['value'][0]]+[r[1] for r in answers]
        errors[i].append([(w-10000*row['active'])**2 for w in ps])
        if j==2:
            hour12[i]=(row['active'],ps)
assert records==load('evidence101/records') and wire==chain
assert sha256(wire.encode()).hexdigest()==load('evidence101/manifest')['checkpoint']
report=load('evidence101/report')
def grade(ids):
    return [mean(mean(e[k] for e in errors[i]) for i in ids)/10**8 for k in range(5)]
groups={}
for name,result in {**report['groups'],'all':report['all']}.items():
    ids=set(errors) if name=='all' else {r['id'] for r in inp[name]}&set(errors)
    scores=grade(ids)
    for k,score in enumerate(result['scores']):
        assert abs(scores[k]-score['by'])<1e-14
        assert score['falseAlarms']==sum(not y and p[k]>=5000 for i,(y,p) in hour12.items() if i in ids)
        assert score['misses']==sum(y and p[k]<5000 for i,(y,p) in hour12.items() if i in ids)
    groups[name]=[round(s,12) for s in scores]
components=[]
left=set(errors)
while left:
    block={min(left)}
    while True:
        more={i for i in left-block if any(lineage(i)&lineage(k) for k in block)}
        if not more:
            break
        block.update(more)
    components.append(sorted(block))
    left-=block
assert sorted(components)==sorted(v['ids'] for v in report['families'])
for group in report['families']:
    values=grade(set(errors)-set(group['ids']))
    assert all(abs(a-b)<1e-14 for a,b in zip(values[:3],group['loss'],strict=True))
truth={r['id']:r['active'] for r in prior}
truth.update({i:1 for i,r in origins.items() if r['d']<0})
for scores,metric in zip([{i:a['score'] for i,a in cpu.items()},dict(load('evidence101/ternary')['scores'])],report['decoder'],strict=True):
    assert set(scores)==set(truth)
    assert abs(metric['by']-mean((scores[i]/10000-y)**2 for i,y in truth.items()))<1e-13
    assert metric['falseAlarms']==sum(not y and scores[i]>=5000 for i,y in truth.items())
    assert metric['misses']==sum(y and scores[i]<5000 for i,y in truth.items())
out=dict(records=len(records),weights=m['w'],groups=groups,families=components,wire=sha256(wire.encode()).hexdigest())
Path('build/101/independent.json').write_text(encode(out)+'\n')
print(out)
