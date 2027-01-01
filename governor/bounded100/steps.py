"""Offline convex calibration benchmark using training data only. No issuance."""
from collections import Counter
from fractions import Fraction as F
from pathlib import Path
import json

rows=json.loads(Path('bounded100/input.json').read_bytes())['training']['rows']
counts=Counter(v[0] for v in rows)
ix=range(4)
def solve(matrix,b):
    # Exact elimination. Positive regularization makes the system positive definite.
    a=[row+[v] for row,v in zip(matrix,b)]
    for i in ix:
        a[i]=[v/a[i][i] for v in a[i]]
        for j in ix:
            if i!=j:
                a[j]=[x-a[j][i]*y for x,y in zip(a[j],a[i])]
    return [row[-1] for row in a]

def run(k):
    # Fit corrections to the equal average in the span of centered forecasts.
    # F(u) = sum_i w_i (mean_i + centered_i.u - y_i)^2 + .01 ||u||^2.
    # The sum of corrections at the optimum is zero. Signs are unrestricted.
    H=[[F(i==j,50) for j in ix] for i in ix]
    b=[F(0)]*4
    for identifier,y,z,*pairs in rows:
        p=[F(n,10000) for n in pairs[k::2]]
        mid=sum(p)/4
        x=[v-mid for v in p]
        for i in ix:
            w=2*x[i]/counts[identifier]
            b[i]+=w*((y,z)[k]-mid)
            for j in ix:
                H[i][j]+=w*x[j]
    optimum=solve(H,b)
    assert sum(optimum)==0
    assert all(sum(H[i][j]*optimum[j] for j in ix)==b[i] for i in ix)
    # Symmetric Hessian. The largest absolute row sum bounds its spectral norm.
    L=max(sum(map(abs,row)) for row in H)
    mat=[[float(v) for v in r] for r in H]
    rhs=list(map(float,b))
    goal=list(map(float,optimum))
    results=[]
    for c in (1,1.5,1.75):
        u=[0.0]*4
        prev=None
        for t in range(100001):
            if max(abs(u[i]-goal[i]) for i in ix)<=1e-8:
                break
            grad=[sum(mat[i][j]*u[j] for j in ix)-rhs[i] for i in ix]
            value=sum((u[i]-goal[i])*grad[i] for i in ix)/2
            assert prev is None or value<=prev+1e-15
            prev=value
            u=[v-c*dv/float(L) for v,dv in zip(u,grad)]
        else:
            raise RuntimeError('Tolerance not reached')
        results.append(dict(multiplier=c,iterations=t))
    return dict(L=float(L),weights=[round(float(v)+.25,10) for v in optimum],runs=results)

if __name__=='__main__':
    result=dict(exploratory=True,live=False,trainingOnly=True,deadline=run(0),nextDay=run(1))
    Path('build/100/steps.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print(result)
