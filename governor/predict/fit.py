"""Frozen seven-day outcomes. Censored cases never supply negative labels."""
from pathlib import Path as P
import numpy as np, csv, json, hashlib, math
D=86400
FRAME=P('predict/frame.csv')
frame=list(csv.DictReader(FRAME.open()))
for r in frame:
    for k in 'id filed group long decision event failed bp'.split(): r[k]=int(r[k] or 0)
assert len({r['id'] for r in frame})==len(frame)==4143
assert all(x['filed']<=x['decision']<=x['event'] for x in frame)
engines=[x for x in frame if x['group']==3]
assert len(engines)==90
def pair(x):return x['old'],x['next']
# Historical reconstruction uses only executed predecessors observable at filing.
def vec(index):
    g,i=divmod(index,8)
    return [1,*[int(k==g) for k in range(8)],int(bool(i&4)),int(bool(i&2)),i&1]
def error(rows,forecast):
    return round(sum((y-p/10000)**2 for y,p in zip(rows,forecast))/len(rows),8) if rows else None
def bp(v):return max(1,min(9999,int(10000*v+.5)))
def fit(xs):
    X=np.array([vec(x['index']) for x in xs],dtype=float)
    y=np.array([x['failed'] for x in xs],dtype=float)
    # Penalize every feature except the intercept, using a fixed unit penalty.
    reg=np.diag([0.]+[1.]*(X.shape[1]-1))
    w=np.zeros(X.shape[1])
    for _ in range(35):
        p=1/(1+np.exp(-X@w))
        w-=np.linalg.solve(X.T@((p*(1-p))[:,None]*X)+reg, X.T@(p-y)+reg@w)
    return [bp(1/(1+math.exp(-np.dot(vec(i),w)))) for i in range(64)]
failures=[x for x in frame if x['failed']]
for x in frame:
    prev=[a for a in failures if a['group']==x['group'] and a['id']<x['id'] and 0<x['filed']-a['event']<=30*D]
    x['recent']=max([r['event'] for r in prev],default=0)
    x['cohort']=-1
    x['prior']=0
    conflict=False
    if x in engines:
        p=max([r for r in engines if not r['failed'] and r['id']<x['id'] and r['event']<x['filed']],key=lambda v:v['event'],default=None)
        if p:
            x['prior']=p['id']
            same=pair(x)==pair(p)
            active=p['old'] if p['bp']==0 else p['next'] if p['bp']==10000 else ''
            conflict=x['old']==x['next'] or (not same and active!=x['old'])
            if not conflict and x['bp']>(p['bp'] if same else 0):
                x['cohort']=0 if not same else 1 if x['filed']-p['event']<7200 else 2
        x['reversal']=min([u['event'] for u in engines if not u['failed'] and u['event']>x['event'] and pair(x)==pair(u) and u['bp']<x['bp']],default=0)
        x['rolled']=int(x['event']<x['reversal']<=x['event']+7*D)
    x['index']=8*x['group']+4*int(bool(prev))+2*x['long']+int(conflict)
def forecast(train,cut,until=None):
    def eligible(x):return x['decision']+7*D<cut and x['event']<=x['decision']+7*D
    xs=[x for x in train if eligible(x)]
    rate=bp(sum(x['failed'] for x in xs)/len(xs))
    table=fit(xs)
    rolls=[r for r in train if r['cohort']>=0 and not r['failed'] and r['event']+7*D<cut]
    def count(rs):return [len(rs),sum(r['rolled'] for r in rs)]
    n,k=count(rolls)
    prior=(k+.5)/(n+1)
    groups=[count([x for x in rolls if x['cohort']==c]) for c in range(3)]
    # Shrink each small cohort towards the pooled estimate with 20 pseudo-observations.
    odds=[bp((v+20*prior)/(m+20)) for m,v in groups]
    return dict(cut=cut,n=len(xs),failures=sum(x['failed'] for x in xs),rate=rate,table=table,
                rollN=n,rollEvents=k,releasePairs=len({pair(x) for x in rolls if x['rolled']}),
                rollBase=bp(prior),cells=groups,roll=odds)
split=144179
start=min(x['filed'] for x in frame if x['id']>=split)
stop=1798638000
test=forecast([r for r in frame if r['id']<split],start)
live=forecast(frame,stop)
future=[x for x in frame if x['id']>=split and x['filed']>=start and x['decision']+7*D<stop]
reverse=[x for x in future if x['cohort']>=0 and not x['failed'] and x['event']+7*D<stop]
def result(rows,truth,base,key,col):
    y=[x[truth] for x in rows]
    values=[test[key][r[col]] for r in rows]
    return dict(n=len(y),events=sum(y),brier=error(y,values),baseline=error(y,[test[base]]*len(y)))
analysis=dict(train=test,failure=result(future,'failed','rate','table','index'),
    rollback=result(reverse,'rolled','rollBase','roll','cohort'),
    affectedPairs=len({pair(x) for x in reverse if x['rolled']}))
content=dict(source=hashlib.sha256(FRAME.read_bytes()).hexdigest(),validation=analysis,live=live)
q=P('predict/model.json')
text=json.dumps(content,indent=2)+'\n'
if q.exists():assert q.read_text()==text
else:q.write_text(text)
print(analysis['failure'],analysis['rollback'],analysis['affectedPairs'])
print({k:v for k,v in live.items() if k!='table'})
def make(x):
    return '{id=%d;at=%d;failure=%s;pair={old="%s";next="%s";bp=%d}}'%(x['id'],x['event'],str(bool(x['failed'])).lower(),x['old'],x['next'],x['bp'])
history=',\n'.join(make(x) for x in engines)
last=[max([r['event'] for r in failures if r['group']==i],default=0) for i in range(8)]
m=P('build/9')
m.mkdir(exist_ok=True,parents=True)
(m/'Learn.mo').write_text('''import R "Rules";
module {
 public type Incident={id:Nat64;at:Nat64;failure:Bool;pair:R.Pair};
 public let history:[Incident]=[%s];
 public let last:[Nat64]=%s;
 public let failure:[Nat]=%s;
 public let roll:[Nat]=%s;
 public let testFailure:[Nat]=%s;
 public let testRoll:[Nat]=%s;
 public let failures:[(Nat64,Nat,Nat64)]=[%s];
 public let version="%s"
}
'''%(history,last,live['table'],live['roll'],test['table'],test['roll'],','.join('(%d,%d,%d)'%(x['id'],x['group'],x['event']) for x in failures),hashlib.sha256(text.encode()).hexdigest()))
