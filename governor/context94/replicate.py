"""Independent arithmetic for the replay and the optional publication check."""
import json
from pathlib import Path
from itertools import product

def read(name):
    return json.loads(Path(name+'.json').read_bytes())

def score(train,x):
    f,mask,dep,large,peer,rel,hist,foot,req,prior=x
    yes,total,near,starts=0,0,0,0
    examples=[]
    for _,epoch,g,code,p,b,c,r,h,u,t,y in train:
        bits=2 if 16 in (mask,code) else min(2,(mask^code).bit_count())
        d=bits+(dep!=p)+(large!=b)+(peer!=c)+2*((f!=g)+(rel!=r)+(hist!=h)+(foot!=u)+(req!=t))
        near+=int(d<=4)
        starts+=int(d<=4 and y)
        weight=max(10-d,0)**2*(3 if epoch else 1)
        total+=weight
        yes+=weight*y
        examples.append((weight,y))
    values=[((yes-w*y)*10000+200*prior)//(total+200-w) for w,y in [(0,0)]+examples]
    low,high=min(values),max(values)
    flags=sum(2**i for i,v in enumerate([mask==16 or dep==3,foot==3,req==1,req==3,
                  near<5,low<5000<=high,high-low>2000]) if v)
    return [[1,values[0],low,high,prior if flags else values[0],flags],[near,starts,total]]

def fixed(doc,sample,family):
    if [doc['id'],doc['version'],doc['base']]!=[sample['id'],sample['version'],sample['base']]:
        raise ValueError('Source mismatch')
    return [family,*source_flags(sample),int(doc['commits']>=5)]

def source_flags(sample):
    files=sample['files']
    mask=sum(2**j for j,(before,after) in enumerate(files[:4]) if before!=after)
    if not all(all(pair) for pair in files[:4]):
        mask=16
    packages=sample['packages']
    dep=3 if packages is None else 1 if sum(packages) else 2 if files[4][0]!=files[4][1] else 0
    return [mask,dep]

def paths(train,features,earlier):
    checks=earlier['daily'][earlier['at']]
    for flags in product(range(3),range(3),range(3),range(4),range(4)):
        prior=checks[flags[0]*6][1]
        answer,support=score(train,[*features,*flags,prior])
        yield answer[1:]+support
