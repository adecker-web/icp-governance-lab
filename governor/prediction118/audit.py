"""Independent replay using dates, separate sets of calendar increments and an exact median."""
from pathlib import Path
from statistics import median
from fractions import Fraction
from math import ceil
from hashlib import sha256
import json

root = Path('prediction118')
def get(name):
    return json.loads((root/name).read_bytes())
def sha(x):
    return sha256(x).hexdigest()
def digest(x):
    return sha(json.dumps(x,separators=(',',':')).encode())
constants, projected = get('lock.json'), get('results.json')
providers, holders = get('providers.json'), get('../behavior117/history.json')
assert digest(holders)==constants['history'] and digest(providers)==constants['providers']
assert digest(projected)==constants['results']
periods=get('../effects116/records.json')['months'][1:]
assert [[p['first'],p['last'],p['digest']] for p in periods]==providers['digests'][:-1]
D=86400
start,end=1768262400,1798761600
assert [v[0] for v in providers['records']]==list(range(start,end+1,D))
assert providers['algorithm']==2
def rnd(n):
    return (1 if n>0 else -1)*int(abs(n)+Fraction(1,2))

F,S,B,M=[],[],[],[]
for k in range(6):
    if k<4:
        x={r[0]:r[[1,2,4,5][k]] for r in holders['rows'] if start<=r[0]<=end}
    else:
        x={r[0]:r[k-3] for r in providers['records']}
    def diffs(t):
        return (x[t]-x[t-7*D], x[t]-x[t-28*D])
    origins={t:diffs(t) for t in x if t-7*D in x and t-28*D in x}
    for h in (7,14,28):
        H=h*D
        old={}
        total=[0]*4
        count=wins=ties=hits=0
        for t in range(start+87*D,end+1,7*D):
            u,v=origins[t]
            eligible=sorted((4*abs(u-a)+abs(v-b),-j,x[j+H]-x[j])
                  for j,(a,b) in origins.items() if j+H<=t and j+H in x)
            raw=max(0,x[t]+median(y for _,_,y in eligible[:21]))
            days=set()
            matches=[]
            for dist,negative,change in eligible:
                j=-negative
                block=set(range(j+D,j+H+D,D))
                if block.isdisjoint(days):
                    days.update(block)
                    matches.append([(j-start)//D,dist,change])
                    if len(matches)==7: break
            assert len(days)==len(matches)*h and max(days)<=t
            pred=max(0,x[t]+median([m[2] for m in matches]+[0]*(7-len(matches))))
            drift=max(0,x[t]+rnd(Fraction(h*v,28)))
            old[t+H]=pred
            if t<end-168*D or (end-t)%H: continue
            errors=sorted(abs(x[target]-y) for target,y in old.items() if target<=t)
            radius=errors[ceil(Fraction(4*(len(errors)+1),5))-1]
            lo,hi=max(0,pred-radius),pred+radius
            if t==end:
                F.append([k,h,t,t+H,x[t],pred,x[t],drift,lo,hi,len(eligible),len(errors),raw,len(matches)])
                M.append(matches)
            else:
                actual=x[t+H]
                B.append([k,h,(t-start)//D,actual,pred,x[t],drift,lo,hi,raw])
                loss=[abs(y-actual) for y in [pred,x[t],drift,raw]]
                total=[a+b for a,b in zip(total,loss)]
                wins+=loss[0]<loss[1]
                ties+=loss[0]==loss[1]
                hits+=lo<=actual<=hi
                count+=1
        assert count*h==168
        S.append([k,h,count,*total[:3],wins,ties,count-wins-ties,hits,total[3]])
assert projected==dict(forecasts=F,summary=S,tests=B,neighbors=M)
pin=get('manifest.json')
assert sha((root/'lock.json').read_bytes())==pin['seal']
wire=('SSGI118 '+pin['seal']+'\n'+''.join(','.join(map(str,r))+'\n' for r in F+S+B+sum(M,[]))).encode()
assert sha(wire)==pin['checkpoint'] and wire==Path('build/118/expected.txt').read_bytes()
assert pin['wasm']==sha(Path('deploy/prediction118/prediction118.wasm').read_bytes())
print('Independent replay matched',len(B),'historical tests,',len(F),'forecast rows and',sum(map(len,M)),'non-overlapping matches.')
