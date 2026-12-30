"""Fit a stage-specific additive LM logit adapter on frozen decoder representations."""
from pathlib import Path
import numpy as np
p=Path('build/p5')
y=np.loadtxt(p/'train.tsv',usecols=(0,1,2),dtype=int)
x=np.fromfile(p/'hidden.f32',dtype='<f4').reshape(len(y),3,582).astype('float64')
with (p/'adapter.hpp').open('w') as f:
    f.write('static constexpr float adapter[3][6][577]={\n')
    for j,m in enumerate((6,6,3)):
        h=x[:,0 if j==2 else j,:576]
        logits=x[:,j,576:576+m] if j!=2 else np.zeros((len(y),3))
        target=6*np.eye(m)[y[:,j]]-.08*logits
        avg=h.mean(axis=0)
        a=h-avg
        gram=a@a.T
        lam=.002*np.trace(gram)/len(y)
        w=a.T@np.linalg.solve(gram+lam*np.eye(len(y)),target-target.mean(axis=0))
        b=target.mean(axis=0)-avg@w
        print('field',j,'fit matches',int(((h@w+b+.08*logits).argmax(1)==y[:,j]).sum()),'of',len(y))
        f.write('{\n')
        for row in np.vstack([w,b]).T:
            f.write('{'+','.join(float(round(z,7)).hex()+'f' for z in row)+'},\n')
        f.write('},\n')
    f.write('};\n')
