"""Check the full forecast histogram and title head independently."""
import json,runpy
from hashlib import sha256
from pathlib import Path

prev=runpy.run_path('counsel111/replay.py')
get,check,cases=[prev[k] for k in ('get','check','cases')]
fixed,records,report,f,docs,claims=[get('proof112/'+k) for k in ('lock','records','report','features','archive','evidence')]
for name,digest in fixed['source'].items():
    assert sha256(Path(name).read_bytes()).hexdigest()==digest
pred={}
for old,v in zip(prev['records'],records,strict=True):
    assert (old['id'],old['j'],old['x'])==(v['id'],v['j'],v['x'])
    x=v['x']
    _,cap,q,p,status,earlier=old['answer'][:6]
    z=[x[j] for j in range(15,len(x),2) for _ in range(x[j+1])]
    assert len(z)==1272 and z==sorted(z)
    a,b=z[635:637]
    med=(a+b)//2
    reversals=sum((y>=5000)!=(p>=5000) for y in z)
    counts=[n for value in (a,b) for n in (sum(y<value for y in z),sum(y>value for y in z))]
    veto=(med>=5000)!=(p>=5000) and ((earlier>=5000)==(p>=5000) or reversals<1145)
    out=p if status>=4 else (4999+int(p>=5000) if veto else med)
    assert v['answer']==[1,cap,out,p,status,q,earlier,a,b,reversals,1272,int(z[0]<5000<=z[-1]),int(veto)]+counts
    pred[v['id'],v['j']]=out
loss=check(cases,[pred[x[13],j] for x,j,*_ in cases],report['all']['phase112'])
h={i:x for i,*x in f['rows']}
g=[list(h)[i:i+30] for i in range(0,90,30)]
def fit(ids):
    return dict(n=len(ids[0]),sums=[[sum(c) for c in zip(*(h[i] for i in group),strict=True)] for group in ids])
def distance(m,i):
    return [sum((m['n']*v-u)**2 for v,u in zip(h[i],x,strict=True)) for x in m['sums']]
use=[v[:8] for v in g]
assert fit(use)==fixed['seed']
for expected in fixed['rounds']:
    m=fit(use)
    for k,group in enumerate(g):
        def difficulty(i):
            d=distance(m,i)
            return (min(d[:k]+d[k+1:])-d[k],i)
        use[k]+=sorted(set(group)-set(use[k]),key=difficulty)[:4]
    assert fit(use)==expected
assert use==fixed['ids'] and fit(use)==fixed['head']
for doc,r in zip(docs['rows'],claims,strict=True):
    m,b,op,parents,*earlier=doc['packet']
    d=distance(fixed['head'],m[0])
    a,c,_=sorted(range(3),key=d.__getitem__)
    assert r[0][1:]==[a,c,1+(a!=m[1])] and r[1:4]==[m,b,op] and r[5]==parents
    def step(s,v):
        k=v[0]
        if not s:return []
        if k==1:return v[1:]
        if k==0:
            return v[1:] if (s[:2]==v[1:3] or (s[2]==0 and v[1]==s[0]) or (s[2]==10000 and v[1]==s[1])) else []
        old,add,drop=set(s),set(v[3:3+v[1]]),set(v[3+v[1]:])
        return sorted((old-drop)|add) if drop<=old and not old&add else []
    hit=m[1] in (a,c)
    target=step(b,op) if hit else []
    alt=b if hit and parents else []
    for v in earlier+[op]:alt=step(alt,v)
    assert target==r[4] and alt==r[6]
    assert r[0][0]==(1 if not m[4] else m[5] or (6 if not hit else 2 if not target else 3 if parents else 0))
result=dict(loss=str(loss),fits=1272,records=len(pred),requests=len(claims))
Path('build/112/independent.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print('Verified',result)
