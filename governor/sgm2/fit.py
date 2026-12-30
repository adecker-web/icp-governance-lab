"""Fit three outputs on the frozen decoder with five extra measurements on the action."""
from pathlib import Path
import json,numpy as np
p=Path('build/p5')
y=np.loadtxt(p/'train.tsv',usecols=(0,1,2),dtype=int)
x=np.fromfile(p/'hidden.f32',dtype='<f4').reshape(len(y),3,582).astype('float64')
lex=json.loads(Path('specialist/signals.json').read_text())
def extra(row):
    _,text,ctx=row.lower().split('\t')
    return ['limits tighter.' in ctx,'tests different.' in ctx,', 0 failed.' not in ctx,
            'tests missing.' in ctx or any(w in text for w in lex['missing']),
            any(w in text for w in lex['warning'])]
features=np.array([extra(r) for r in (p/'train.tsv').read_text().splitlines()],float)
rows=[]
for j,m in enumerate((6,6,3)):
    h=x[:,j,:576]
    if j==2:h=np.hstack([h,2*features])
    target=6*np.eye(m)[y[:,j]]-.08*x[:,j,576:576+m]
    avg=h.mean(axis=0)
    a=h-avg
    gram=a@a.T
    lam=.002*np.trace(gram)/len(y)
    w=a.T@np.linalg.solve(gram+lam*np.eye(len(y)),target-target.mean(axis=0))
    b=target.mean(axis=0)-avg@w
    print('field',j,'fit matches',int(((h@w+b+.08*x[:,j,576:576+m]).argmax(1)==y[:,j]).sum()),'of',len(y))
    rows.extend(np.vstack([w[:576],b]).T)
    if j==2:rows.extend((2*w[576:]).T)
(p/'combined.csv').write_text(''.join(','.join(str(round(z*1e7)) for z in row)+'\n' for row in rows))
