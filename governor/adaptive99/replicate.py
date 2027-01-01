"""Separate integer implementation used by the ledger writer and archive replay."""
from functools import lru_cache
from importlib.util import spec_from_file_location, module_from_spec
spec = spec_from_file_location('survival', 'survival98/replicate.py')
old = module_from_spec(spec)
spec.loader.exec_module(old)
D, U, MARKS, digest = old.DAY, old.U, old.MARKS, old.digest

@lru_cache(maxsize=16384)
def integral(times, h, t):
    def part(low, high):
        return max(0,min(U,(t-low)*U//(high-low)))
    return part(0,h)+sum(part(max(0,a-5400),min(h,a+5400)) for a in times)

@lru_cache(maxsize=256)
def window(times,d):
    h=old.knots(d)[-1]
    result=[]
    for q in [1,5,9]:
        left,right=-1,h
        while right-left>1:
            mid=(left+right)//2
            if 10*integral(times,h,mid)<q*(len(times)+1)*U:
                left=mid
            else:
                right=mid
        result.append(right)
    return result

def experts(base,times,x):
    p,c,d,l,_,t,s=x
    paths=[old.score(base,p,k,d,b,t,seen)[0][1:] for k,b,seen in [(4,0,0),(c,0,0),(c,l,s)]]
    h=old.knots(d)[-1]
    full=(1+len(times))*U
    past=integral(times,h,t)
    pending=p*(full-past)+(10000-p)*full
    paths.append([10000*p*(v-past)//(pending or 1) for v in [full,integral(times,h,t+D)]])
    return paths

def fit(training):
    return tuple(tuple(v) for v in training['base']), tuple(training['times']), tuple(tuple(v) for v in training['lessons'])

@lru_cache(maxsize=4096)
def weights(lessons,j,c,l,novel,s):
    costs=[2*10**8]*4
    count=0
    for _,b,k,a,seen,y,z,*values in lessons:
        if j==b:
            count+=1
            weight=2**sum((c==k,l==a,s==seen))
            for i in range(4):
                costs[i]+=weight*((10000*y-values[2*i])**2+(10000*z-values[2*i+1])**2)
    votes=[10**12//v for v in costs]
    if novel:
        votes[1]//=2
        votes[2]//=2
    if not l:
        votes[2]=0
    w=[7500*v//sum(votes) for v in votes]
    w[3]+=1250
    w[0]=10000-sum(w[1:])
    return w,[j,count,*costs]

def score(m,x):
    base,times,lessons=m
    p,c,d,l,novel,t,s=x
    j=max(i for i,a in enumerate(MARKS) if a<=t)
    w,stats=weights(lessons,j,c,l,novel,s)
    estimates=experts(base,times,x)
    raw=[sum(v*b for v,b in zip(w,col))//10000 for col in zip(*estimates)]
    by,nxt=raw
    if not p or t==old.knots(d)[-1]:
        by=nxt=0
    elif p<10000:
        by=min(9999,max(1,by))
        nxt=min(by,max(1,nxt))
    return [[1,by,nxt],w,window(times,d),stats,raw,*estimates,[sum(col)//4 for col in zip(*estimates)]]

def projections(m,x):
    p,c,d,l,novel=x
    times=[0,21600,43200,*range(D,(21-d)*D,D),old.knots(d)[-1]]
    return [[t,score(m,x+[t,0]),score(m,x+[t,1]) if l and t else None] for t in times]

def options(training,phase98,novel):
    m=fit(training)
    return [[p,*[digest(projections(m,[p,phase98['cue'],phase98['d'],l,novel])) for l in (0,1)]]
            for p,_,_ in phase98['options']]
