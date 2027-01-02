"""Fit on the 120 lessons only. No lexical weights or outcomes enter this fit."""
import numpy as np
import hashlib,json
from pool import load,work,Path
def fit(x,y,ratio,penalty):
    # Independent rescaling of the two views, followed by centering.
    weights=np.repeat([1,ratio],576)
    z=x*weights
    mu=z.mean(axis=0)
    z=z-mu
    gram=z@z.T
    C=np.linalg.solve(gram+np.eye(len(z))*penalty*np.trace(gram)/len(z),np.eye(6)[y]-1/6)
    w=(z.T@C).T*weights
    bias=-(w@x.mean(axis=0))
    return np.rint(np.column_stack([w,bias])*100000000).astype(np.int64)
def main():
    x=load('pool-fit').astype(float)
    assert x.shape==(120,1152)
    y=np.arange(120)//20
    scores=[]
    for ratio in (1,2,0.5):
        for penalty in (1.0,0.1,0.01,10.0):
            out=np.zeros(120,dtype=int)
            for j in range(5):
                test=np.arange(120)%5==j
                w=fit(x[~test],y[~test],ratio,penalty)
                out[test]=(x[test]@w[:,:-1].T+w[:,-1]).argmax(axis=1)
            # False economic tags or missed economic clauses each incur one
            # extra point in the loss used for selecting hyperparameters.
            miss=int(sum(y!=out))
            econ=int(sum((y==0)!=(out==0)))
            scores.append([miss+econ,miss,econ,ratio,penalty])
    best=min(scores,key=lambda r:r[0])
    w=fit(x,y,*best[-2:])
    assert np.all(np.abs(w[:,:-1])<10000000)
    frozen=dict(train=hashlib.sha256(x.astype('<i2').tobytes()).hexdigest(),folds=scores,best=best,head=w.tolist())
    payload=json.dumps(frozen,separators=(',',':'))+'\n'
    (work/'ridge.json').write_text(payload)
    print('Second reader lock',hashlib.sha256(payload.encode()).hexdigest(),best)
if __name__=='__main__':main()
