"""Independent training and conditional tables, including the public writer."""
from collections import defaultdict

def fit(rows):
    votes=[[] for _ in range(5)]
    groups=defaultdict(list)
    for _,kind,group,waiting,y in rows:
        groups[kind,group].append(y)
        if waiting:
            votes[4].append(10000*y)
    for (kind,_),values in groups.items():
        votes[kind].append(10000*sum(values)//len(values))
    def estimate(a):
        return (5000+sum(a))//(1+len(a))
    model=[]
    for a in votes:
        checks=[estimate(a)]+[estimate(a[:j]+a[j+1:]) for j in range(len(a))]
        model.append([len(a),sum(a),checks[0],min(checks),max(checks)])
    return model

def score(model,x):
    if len(x)!=5 or any(type(v)!=int or not 0<=v<=k for v,k in zip(x,[10000,3,1,1,2])):
        return [[0]]
    p,c,block,watch,state=x
    if (c and (watch or state)) or (state==2 and not watch):
        return [[0]]
    n,_,rate,_,_=model[c]
    q=p+(rate-p)//2
    reasons=[block,c==1,watch,n<3,(q>=5000)!=(p>=5000)]
    why=next((i+1 for i,r in enumerate(reasons) if r),0)
    if why:
        q=p
    stress=p//2 if watch and not block else p
    size,_,target,_,hi=model[4]
    clock=q
    if state and not block and q>=5000 and size>=3 and hi<5000:
        clock=target
    final=clock if state==2 else q
    return [[1,q,stress,why],[final,clock,int(q!=final)],model[c],model[4]]

def paths(train,context,revision):
    model=fit(train)
    code=revision['cue']
    routes=[[0,0]] if code else [[0,0],[0,1],[1,0],[1,1],[1,2]]
    table=[]
    for j,(r,prior) in enumerate(zip(context['options'],revision['options'],strict=True)):
        p=prior[0][2]
        block=int(bool(r[4]%4 or j%4 or r[5]==0))
        options=[]
        for watch,state in routes:
            first,late,*_=score(model,[p,code,block,watch,state])
            options.append(first[1:3]+late[:2])
        table.append(options)
    return routes,table
