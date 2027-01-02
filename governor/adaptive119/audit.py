"""Separate replay with explicit leave-one-window-out checks and dated slices."""
from pathlib import Path
from fractions import Fraction
from statistics import median
from hashlib import sha256
from math import ceil
import json

def get(path):
    return json.loads(Path(path+'.json').read_bytes())
def sha(b):
    return sha256(b).hexdigest()
def digest(obj):
    return sha(json.dumps(obj, separators=(',',':')).encode())
def rnd(n):
    return (1 if n>0 else -1)*int(abs(n)+Fraction(1,2))
def level(x,i,h):
    # Reconstruct the prior method from changes, without importing its estimates.
    dif=lambda t,w:x[t]-x[t-w]
    candidates=[]
    for j in range(28,i-h+1):
        if any(x[z] is None for z in (j,j-7,j-28,j+h)): continue
        d=4*abs(dif(i,7)-dif(j,7))+abs(dif(i,28)-dif(j,28))
        candidates.append((d,-j))
    seen=set()
    gains=[]
    for _,neg in sorted(candidates):
        j=-neg
        period=set(range(j+1,j+h+1))
        if seen.isdisjoint(period):
            gains.append(x[j+h]-x[j])
            seen.update(period)
            if len(gains)==7: break
    return max(0,x[i]+median(gains+[0]*(7-len(gains))))
def oracle(x,i,h,previous):
    recent=[x[t]-x[t-7] for t in range(i-56,i+1,7)]
    signs=[(n>0)-(n<0) for n in recent[-4:]]
    mode=0 if not any(signs) else 1 if signs[-1]==1 and signs.count(1)>=3 else 2 if signs[-1]==-1 and signs.count(-1)>=3 else 3
    drift=Fraction((x[i]-x[i-28])*h,28)
    arr=[max(0,x[i]+v) for v in [0,rnd(drift),rnd(drift/2),int(median(recent))*h//7]]
    arr.append(level(x,i,h))
    keydates=range(i-h-7,max(86,i-13*h-7),-h)
    pool=[]
    for j in keydates:
        typ,points,_=previous[j]
        assert j+h+2<=i
        pool.append([j,j+h,typ,1+int(typ==mode),x[j+h]]+points)
    assert len(pool)<=12
    def loss(m,exclude=-1):
        return sum(r[3]*abs(r[4]-r[m+5]) for z,r in enumerate(pool) if z!=exclude)
    base=loss(0)
    details=[]
    for m in range(5):
        now=loss(m)
        slack=min([base-now]+[loss(0,j)-loss(m,j) for j in range(len(pool))])
        qualified=m==0 or (slack>0 and now*20<=base*19 and len(pool)>=4)
        details.append([m,arr[m],now,slack,int(qualified)])
    winner=min((r[2],r[0]) for r in details if r[4])[1]
    return mode,arr,winner,pool,details

holders=get('behavior117/history')
providers=get('prediction118/providers')
previous=get('prediction118/results')
data=get('adaptive119/results')
lock=get('adaptive119/lock')
for name,v in [('providers',providers),('history',holders),('results',data),('priorReceipt',get('prediction118/opening'))]:
    assert lock[name]==digest(v)
assert lock['design']==get('adaptive119/design')
assert lock['parent']==get('prediction118/manifest')['checkpoint']
balances={v[0]:[v[1],v[2],v[4],v[5]] for v in holders['rows']}
X=[balances.get(t,[None]*4)+[n,b] for t,n,b in providers['records']]
F,S,R,E,T,matched=[],[],[],[],[],[]
for k in range(6):
    x=[r[k] for r in X]
    for h in (7,14,28):
        past={}
        sums=[0]*6
        wins=ties=hits=n=0
        count=[0]*5
        for i in range(87,354,7):
            state,v,winner,pool,details=oracle(x,i,h,past)
            selected=v[winner]
            past[i]=state,v,selected
            if i<185 or (i-185)%h: continue
            residuals=sorted(abs(record[2]-x[j+h]) for j,record in past.items() if j+h<=i-2)
            assert len(residuals)>=10
            radius=residuals[ceil(Fraction((len(residuals)+1)*4,5))-1]
            lo,hi=max(0,selected-radius),selected+radius
            m=sum(r[3]-1 for r in pool)
            body=[state,winner,selected,lo,hi]+v+[len(pool),m]
            if i==353:
                F.append([k,h,1798761600,1798761600+h*86400]+body+[len(pool)+m,len(residuals)])
                R.append(details)
                E.append(pool)
            else:
                y=x[i+h]
                T.append([k,h,i,y]+body)
                loss=[abs(p-y) for p in [selected]+v]
                sums=[a+b for a,b in zip(sums,loss)]
                wins+=loss[0]<loss[-1]
                ties+=loss[0]==loss[-1]
                hits+=lo<=y<=hi
                n+=1
                count[winner]+=1
        matched.append([item[1][4] for item in past.values()])
        S.append([k,h,n]+sums+[wins,ties,n-wins-ties,hits]+count)
assert data==dict(forecasts=F,summary=S,details=R,evidence=E,tests=T)
assert all(r[13]==p[5] for r,p in zip(F,previous['forecasts']))
assert all(r[:4]+[r[13],r[9],r[10]]==p[:7] for r,p in zip(T,previous['tests']))
assert digest(matched)==lock['matched']
pin=get('adaptive119/manifest')
assert pin['seal']==sha(Path('adaptive119/lock.json').read_bytes())
matrix=F+S+sum(R,[])+sum(E,[])+T
record=('SSGI119 '+pin['seal']+'\n'+''.join(','.join(map(str,r))+'\n' for r in matrix)).encode()
assert sha(record)==pin['checkpoint'] and record==Path('build/119/expected.txt').read_bytes()
assert pin['wasm']==sha(Path('deploy/adaptive119/adaptive119.wasm').read_bytes())
print('Independent replay matched all',len(matrix),'rows, including explicit omission tests and all original Phase 118 predictions')
