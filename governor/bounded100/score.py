"""Independent replay from the previous experts, chronological lessons and event times."""
import itertools
import json
import sys
from fractions import Fraction
from statistics import mean,median
from pathlib import Path
from math import isclose
sys.path.insert(0,str(Path('adaptive99').resolve()))
import replicate as prev
if not __debug__:
    raise RuntimeError('Use assertions')
def read(name):
    return json.loads(Path(name+'.json').read_bytes())
def match(a,b):
    assert isclose(a,b,rel_tol=1e-13,abs_tol=1e-13),(a,b)
def end(x):
    return prev.old.knots(x[2])[-1]
def ns(value):
    return int(value) if value is not None else 10**22
N,U,D=10**9,10**6,86400
CAP=60000000
marks=[0,21600,43200,D,2*D,3*D]
grid=[w for w in itertools.product(range(5),repeat=4) if sum(w)==4]
def mix(w,column):
    return sum(v*p for v,p in zip(w,column))//4
def update(total,rows,k):
    for i,w in enumerate(grid):
        total[k][i]+=sum((mix(w,v)-y*10000)**2 for v,y in rows)*(60//len(rows))
def timing(times,h,p,q):
    def c(t):
        return prev.integral(times,h,t)
    u,z=c(D),c(h)
    def prob(t):
        if t<=D:
            return Fraction(q*c(t),u)
        return p-Fraction((p-q)*(z-c(t)),z-u)
    def conditional(t):
        return int(U*prob(t)/p) if p else U*c(t)//z
    def at(level):
        lo,hi=-1,h
        while hi-lo>1:
            m=(lo+hi)//2
            if conditional(m)<level:
                lo=m
            else:
                hi=m
        return hi
    def interval(r):
        return [at((U-r)//2),at(U//2),h if r==U else at((U+r+1)//2)]
    return lambda t:int(prob(t)),lambda t:abs(2*conditional(t)-U),interval
old=read('adaptive99/input')
model=prev.fit(old['training'])
inp=read('bounded100/input')
initial=read('bounded100/model')
report=read('bounded100/report')
history={r['id']:r for r in read('survival98/training')}
rows={}
seeds=[]
for i,j,_,_,_,y,z,*xs in old['training']['lessons']:
    rows.setdefault(i,[]).append([xs,[y,z]])
    if j==0 and y:
        row=history[i]
        earlier=[v for v in history.values() if v['t']+end(v['x'])<row['t'] and v['self'] is not None]
        times=tuple(sorted(ns(a['self'])//N for a in earlier))
        h=end(row['x'])
        _,get,_=timing(times,h,sum(xs[::2])//4,sum(xs[1::2])//4)
        seeds.append(dict(id=i,h=row['t']+h,score=get(ns(row['self'])//N)))
seeds.sort(key=lambda a:(a['h'],a['id']))
assert seeds==inp['calibration']
total=[[sum((v-1)**2 for v in w)*CAP//16 for w in grid] for k in range(2)]
for group in rows.values():
    for k in range(2):
        update(total,[(xs[k::2],labels[k]) for xs,labels in group],k)
scores=[v['score'] for v in seeds]
assert initial==dict(initial=total,scores=scores[-20:])

# Independently partition at, just before, and just after every boundary.
def paths(l):
    def times(values):
        return {a*N+j for a in values for j in (-1,0,1) if a*N+j>=0}|{10**22}
    return {tuple((j,int(b<t*N),int(a<10**22),int(a<(t+D)*N)) for j,t in enumerate(marks) if t*N<=a)
            for a in times(marks+[t+D for t in marks]) for b in (times(marks) if l else [10**22])}
cases=[paths(0),paths(1)]
assert list(map(len,cases))==[10,41]
def solve(x,indices,allow):
    table={}
    for j,t in enumerate(marks):
        for s in range(1+int(x[3] and j>0)):
            vals=prev.score(model,x+[t,s])
            cols=list(map(list,zip(*vals[5:9])))
            a,b=[mix(grid[i],v) for i,v in zip(indices,cols)]
            raw=[a,b] if a>=b else [(a+b+1)//2]*2
            table[j,s]=dict(cols=cols,raw=raw,equal=vals[9],previous=vals[0][1:])
    def forecast(row,k,i):
        return row['equal'][k]+(i*(row['raw'][k]-row['equal'][k])+16)//32
    def change(k,i,hist):
        diff=0
        for j,s,*ys in hist:
            r=table[j,s]
            p,q=forecast(r,k,i),r['equal'][k]
            diff+=(p-q)*(p+q-20000*ys[k])
        return diff*(60//len(hist))
    possible=cases[x[3]]
    worst=[[max(change(k,i,path) for path in possible) for i in range(33)] for k in range(2)]
    pairs=[(i,j) for i in range(33) for j in range(33) if worst[0][i]<=allow[0] and worst[1][j]<=allow[1]
           and all(forecast(v,0,i)>=forecast(v,1,j) for v in table.values())]
    ticks=max(pairs,key=lambda ij:(sum(ij),min(ij),ij[1]))
    for v in table.values():
        v['value']=[forecast(v,k,i) for k,i in enumerate(ticks)]
    bound=max(abs(sum(change(k,i,path) for k,i in enumerate(ticks))) for path in possible)
    return table,list(ticks),[worst[k][i] for k,i in enumerate(ticks)],bound
events={r['id']:r for r in read('survival98/events')}
origins=read('survival98/input')
timed={v['id']:v for k in ('fresh','replay') for v in origins[k] if v['d']>0}
ordered=sorted((r for k in ('fresh','replay') for r in old[k] if r['d']>0),key=lambda v:(timed[v['id']]['t'],v['id']))
due=[]
closed=[0,0]
paid=[0,0]
peak=[0,0]
last=-1
wealth=Fraction(1)
trace=[]
def drain(t):
    due.sort(key=lambda v:v[:3])
    while due and due[0][0]<t:
        _,_,k,_,amount,lessons,score=due.pop(0)
        closed[k]+=1
        paid[k]+=amount
        update(total,lessons,k)
        if k==0 and score is not None:
            scores.append(score)
def reserve(k):
    return sum(max(worst,0) for _,_,j,worst,*_ in due if j==k)
for r,a in zip(ordered,report['rows'],strict=True):
    i,x=r['id'],r['x']
    t,h=timed[i]['t'],end(x)
    drain(t)
    assert (i,x,t,t+h)==(a['id'],a['x'],a['t'],a['h'])
    assert paid==a['settled'] and closed==a['closed']
    assert [reserve(k) for k in range(2)]==a['reserved']
    allow=[(CAP-paid[k]-reserve(k))//4 for k in range(2)]
    indices=[v.index(min(v)) for v in total]
    radius=sorted(scores[-20:])[16]
    assert (indices,radius,allow)==(a['indices'],a['radius'],a['allowance'])
    table,ticks,worst,bound=solve(x,indices,allow)
    assert (ticks,worst,bound)==(a['ticks'],a['worst'],a['bound'])
    selected=t>last
    assert a['selected']==selected
    if selected:
        last=t+h
    f,get,interval=timing(model[1],h,*table[0,0]['value'])
    g,_,_=timing(model[1],h,*table[0,0]['equal'])
    assert a['cdf']==[f(v) for v in [21600,43200,D,129600,2*D,3*D,4*D,h]]
    assert a['windows']==[prev.window(model[1],x[2]),interval(800000),interval(radius)]
    truth=events[i]
    delay,other=ns(truth['self']),ns(truth['peer'])
    assert (truth['self'],truth['peer'],int(delay<=h*N))==(a['self'],a['peer'],a['active'])
    score=get(delay//N) if delay<=h*N else None
    assert score==a['score']
    checks=[]
    for j,v in enumerate(marks):
        if v*N<=delay:
            s=int(other<v*N)
            checks.append(dict(j=j,s=s,target=[int(delay<=h*N),int(delay<(v+D)*N)],**table[j,s]))
    assert a['rows']==checks
    for k in range(2):
        def loss(name):
            return sum((v[name][k]-10000*v['target'][k])**2 for v in checks)*(60//len(checks))
        diff=loss('value')-loss('equal')
        assert diff==a['excess'][k] and diff<=worst[k]<=allow[k]
        due.append((t+(h if k==0 else 4*D),i,k,worst[k],diff,[(v['cols'][k],v['target'][k]) for v in checks],score))
        peak[k]=max(peak[k],paid[k]+reserve(k))
        assert peak[k]<=CAP
    if selected:
        gain=-sum(a['excess'])
        assert abs(gain)<=bound
        if bound:
            wealth*=1+Fraction(gain,2*bound)
        trace.append(dict(id=i,h=t+h,gain=gain,bound=bound,value=float(wealth)))
    def smooth(t):
        return x[0]*prev.integral(model[1],h,t)//((len(model[1])+1)*U)
    for fn,target in zip([g,smooth,f],a['distribution']):
        match(mean((fn(v)-10000*int(delay<v*N or delay==h*N==v*N))**2 for v in range(3600,h+1,3600))/10**8,target)
drain(10**22)
assert paid==report['settled'] and peak==report['peakRisk']
assert trace==report['evidence']['trace']
assert report['evidence']['crossed']==any(v['value']>=20 for v in trace)
out=dict(training=len(rows),seed=len(seeds),settled=paid,peak=peak,evidence=float(wealth),groups={})
for key in ['fresh','replay','all']:
    g=report['all'] if key=='all' else report['groups'][key]
    sample=[r for r in report['rows'] if key=='all' or any(v['id']==r['id'] for v in old[key])]
    active=[r for r in sample if r['active']]
    assert [len(sample),len(active)]==[g['n'],g['active']]
    for k in range(2):
        for j,name in enumerate(['equal','previous','raw','value']):
            match(g['scores'][k][j],mean(mean((v[name][k]-10000*v['target'][k])**2 for v in r['rows']) for r in sample)/10**8)
    for j,item in enumerate(g['timing']):
        match(g['distribution'][j],mean(v['distribution'][j] for v in sample))
        widths,errors,points,misses=[],[],[],[]
        for r in active:
            low,mid,high=[s*N for s in r['windows'][j]]
            v=ns(r['self'])
            widths.append((high-low)/(3600*N))
            errors.append(abs(mid-v)/(3600*N))
            points.append((high-low+10*max(0,low-v,v-high))/(3600*N))
            if v<low or v>high:
                misses.append(r['id'])
        assert misses==item['misses'] and len(active)-len(misses)==item['hits']
        for name,value in [('width',mean(widths)),('medianError',median(errors)),('score',mean(points))]:
            match(value,item[name])
    out['groups'][key]=dict(n=g['n'],checks=g['checks'],loss=[round(v[-1],12) for v in g['scores']],
                            curve=round(g['distribution'][2],12),hits=g['timing'][2]['hits'])
assert report['status']=='reject' and not report['promote'] and not report['voting']
Path('build/100/independent.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(out)
