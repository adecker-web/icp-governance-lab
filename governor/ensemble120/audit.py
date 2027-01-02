"""Reconstruct from raw daily observations. Use exact fractions and sorted ranks."""
from pathlib import Path
from fractions import Fraction as Q
from math import ceil, floor
from statistics import median
import hashlib, json

def load(path):
    return json.loads(Path(path+'.json').read_text())

def sha(b):
    return hashlib.sha256(b).hexdigest()

def digest(obj):
    return sha(json.dumps(obj, separators=(',',':')).encode())

def nearest(q):
    return (1 if q>=0 else -1)*floor(abs(q)+Q(1,2))

def candidates(x, i, h):
    recent=[x[j]-x[j-7] for j in range(i-56,i+1,7)]
    signs=[(v>0)-(v<0) for v in recent[-4:]]
    mode=0 if not any(signs) else 1 if signs[-1]==1 and signs.count(1)>=3 else 2 if signs[-1]==-1 and signs.count(-1)>=3 else 3
    def distance(j):
        return sum(abs((x[j]-x[j-w])-(x[i]-x[i-w]))*c for w,c in ((7,4),(28,1)))
    origins=[j for j in range(28,i-h+1) if None not in (x[j],x[j-28],x[j-7],x[j+h])]
    matched=[]
    for j in sorted(origins,key=lambda j:(distance(j),-j)):
        if all(abs(j-v)>=h for v in matched):
            matched.append(j)
            if len(matched)==7: break
    move=median([x[j+h]-x[j] for j in matched]+[0]*(7-len(matched)))
    trend=Q((x[i]-x[i-28])*h,28)
    return mode,[max(0,x[i]+d) for d in (0,nearest(trend),nearest(trend/2),median(recent)*(h//7),move)]

def evaluate(v,pool):
    cost=lambda row,m: abs(row[4]-row[m+5])
    ranks=[]
    for row in pool:
        errors=[cost(row,m) for m in range(5)]
        order=sorted(errors,reverse=True)
        ranks.append([2*order.index(e)+order.count(e)-1 for e in errors])
    points=[16+sum(a[m]*p[3] for a,p in zip(ranks,pool)) for m in range(5)]
    plain=[16+sum(a[m] for a in ranks) for m in range(5)]
    loss=lambda m,skip=-1:sum(p[3]*cost(p,m) for j,p in enumerate(pool) if j!=skip)
    eligible=[0]
    for m in range(1,5):
        if len(pool)>=4 and loss(m)*20<=19*loss(0) and all(loss(m,j)<loss(0,j) for j in range(len(pool))):
            eligible.append(m)
    def mean(weights):
        return nearest(sum(Q(w,sum(weights))*p for w,p in zip(weights,v)))
    selected=v[min(eligible,key=loss)]
    vals=[mean(points),v[4],selected,mean([1]*5),median(v),v[0],v[1],mean(plain)]
    details=[[m,v[m],points[m],plain[m],loss(m)] for m in range(5)]
    return vals,details,points

holders=load('behavior117/history')
providers=load('prediction118/providers')
prior=load('adaptive119/results')
original=load('prediction118/results')
data=load('ensemble120/results')
lock=load('ensemble120/lock')
for name,v in [('providers',providers),('history',holders),('results',data),('priorReceipt',load('adaptive119/opening'))]:
    assert lock[name]==digest(v)
assert lock['design']==load('ensemble120/design')
assert lock['parent']==load('adaptive119/manifest')['checkpoint']
balances={v[0]:[v[1],v[2],v[4],v[5]] for v in holders['rows']}
X=[balances.get(t,[None]*4)+[n,b] for t,n,b in providers['records']]
F,S,R,E,T,matched=[],[],[],[],[],[]
for k in range(6):
    x=[r[k] for r in X]
    for h in (7,14,28):
        past={}
        tests=[]
        for i in range(87,354,7):
            state,v=candidates(x[:i+1],i,h)
            pool=[]
            for j in range(i-h-7,max(86,i-13*h-7),-h):
                typ,levels,_=past[j]
                pool.append([j,j+h,typ,1+int(typ==state),x[j+h]]+levels)
            vals,details,points=evaluate(v,pool)
            past[i]=state,v,vals[0]
            if i<185 or (i-185)%h: continue
            errors=sorted(abs(q[2]-x[j+h]) for j,q in past.items() if j+h<=i-2)
            radius=errors[ceil(Q((len(errors)+1)*4,5))-1]
            lo,hi=max(0,vals[0]-radius),vals[0]+radius
            body=[state,len(pool),sum(r[3]-1 for r in pool),len(errors),lo,hi]+vals+points+[sum(points)]
            if i==353:
                F.append([k,h,1798761600,1798761600+h*86400]+body)
                R.append(details)
                E.append(pool)
            else:
                T.append([k,h,i,x[i+h]]+body)
                tests.append([abs(p-x[i+h]) for p in vals]+[int(lo<=x[i+h]<=hi)])
        S.append([k,h,len(tests)]+list(map(sum,zip(*tests))))
        matched.append([q[1][4] for q in past.values()])
assert data==dict(forecasts=F,summary=S,details=R,evidence=E,tests=T)
for key,rows,j in [('forecasts',F,5),('tests',T,4)]:
    assert len(rows)==len(prior[key])==len(original[key])
    for r,a,b in zip(rows,original[key],prior[key]):
        assert r[:4]==a[:4]==b[:4] and r[11]==a[j] and r[12]==b[6]
assert digest(matched)==lock['matched']
pin=load('ensemble120/manifest')
assert pin['seal']==sha(Path('ensemble120/lock.json').read_bytes())
matrix=F+S+sum(R,[])+sum(E,[])+T
wire=('SSGI120 '+pin['seal']+'\n'+''.join(','.join(map(str,r))+'\n' for r in matrix)).encode()
assert sha(wire)==pin['checkpoint'] and wire==Path('build/120/expected.txt').read_bytes()
assert pin['wasm']==sha(Path('deploy/ensemble120/ensemble120.wasm').read_bytes())
print('Independent reconstruction of',len(matrix),'rows and both prior forecast sets passed')
