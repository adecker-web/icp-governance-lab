"""Reconstruct the full histogram, readout, burn market and scores in Python."""
from collections import Counter
from pathlib import Path
from hashlib import sha256
from statistics import median, mean
from fractions import Fraction
import runpy, json

r=runpy.run_path('dissent110/replay.py')
prev,cases,train,learn,predict,get,check,side=[r[k] for k in ('prev','cases','train','learn','predict','get','check','side')]
lock,report,records,a,audit=[get('counsel111/'+k) for k in ('lock','report','records','activations','audit')]
for name,h in lock['source'].items():
    assert sha256(Path(name).read_bytes()).hexdigest()==h
ids=sorted({x[13] for x,j,y,a0 in cases})
models=[r['model']]+[learn(prev['fit'](prev['rows'][:i]+prev['rows'][i+1:])) for i in range(len(train))]
assert len(models)==53 and len(records)==50 and len(ids)==23
answers={}
for rec in records:
    x=rec['x'][:15]
    values=[predict(m,x,omit=k)[2] for m in models for k in [None]+ids]
    hist=sorted(Counter(values).items())
    assert x+[n for row in hist for n in row]==rec['x']
    base=predict(models[0],x)
    _,cap,q,p,status=base[:5]
    lo,mid,hi=min(values),int(median(values)),max(values)
    moved=sum(side(v)!=side(p) for v in values)
    raw=(lo+6*mid+hi)//8
    veto=side(raw)!=side(p) and (side(q)==side(p) or 10*moved<9*len(values))
    value=p if status>=4 else (4999+side(p) if veto else raw)
    assert rec['answer']==[1,cap,value,p,status,q,lo,mid,hi,moved,1272,int(lo<5000<=hi),int(veto)]
    answers[rec['id'],rec['j']]=value
loss=check(cases,[answers[x[13],j] for x,j,*_ in cases],report['all']['phase111'])

def fit(pairs):
    c=[[sum(t) for t in zip(*(a['hidden'][2*i+k] for i in pairs),strict=True)] for k in (0,1)]
    w=[v-u for u,v in zip(*c)]
    return dict(n=len(pairs),w=w,bias=sum(v*v-u*u for u,v in zip(*c)),norm=sum(v*v for v in w))
def score(m,i):
    return 2*m['n']*sum(x*y for x,y in zip(m['w'],a['hidden'][i],strict=True))-m['bias']
use=list(range(6))
for seq in lock['rounds']:
    m=fit(use)
    def rank(i):
        u,v=score(m,2*i),score(m,2*i+1)
        return (-(4*(u>=0)+(v<0)),min(-u,v),i)
    batch=sorted(set(range(60))-set(use),key=rank)[:4]
    assert batch==[t['i'] for t in seq]
    use+=batch
assert use==[s[0] for s in lock['selected']]
m=fit(use)
assert m==lock['head']
assert [i for i in range(120,168) if (score(m,i)>=0)!=i%2]==audit['trained']['errors']
b=[int(d[3]) for d in get('outlook64/daily')]
def label(t):return int(b[t+30]-b[t]>b[t]-b[t-30])
market={}
for t in range(30,len(b)):
    past=[j for j in market if j+30<t]
    w=[10**12//(10**8+sum((market[j][k]-10000*label(j))**2 for j in past)) for k in range(3)]
    pred=[5000,(1+sum(map(label,past)))*10000//(len(past)+2),6500 if b[t]+b[t-14]>2*b[t-7] else 3500]
    mix=sum(x*y for x,y in zip(pred,w))//sum(w)
    market[t]=pred+[mix,len(past)]+w
    assert [t]+market[t]==lock['market'][t-30]
for period,step in [('mature',1),('spaced',30)]:
    for k,name in enumerate(('neutral','rate','trend','pool')):
        score0=mean((Fraction(market[t][k],10000)-label(t))**2 for t in range(30,len(b)-30,step))
        assert abs(float(score0)-audit['market'][period][name])<1e-14
result=dict(histories=len(records)*1272,loss=str(loss),pairs=len(use),days=len(market))
Path('build/111/independent.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print('Verified',result)
