"""Restore or refit the SSGI v3 adapter. Run from governor after preparing the public v2 decoder."""
from pathlib import Path as P
import os,sys,shutil,subprocess as sp,hashlib
root=P('build/23')
root.mkdir(exist_ok=True,parents=True)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run(*args,**kw):sp.run(args,check=True,**kw)
run('g++','-std=c++20','-O3','sgm3/tag.cpp','-o',str(root/'tag'))
if '--tags' in sys.argv:sys.exit()
w=P('sgm3/adapter.csv')
if '--fit' in sys.argv:
    os.environ['OPENBLAS_NUM_THREADS']='1'
    import numpy as np
    a=root/'examples.tsv'
    rows=a.read_text().splitlines()
    assert len(rows)==648
    assert digest(root/'hidden.f32')=='fb9d4bdc6ece66a93de8ed4cee5555b2d62eeccb360437d93d1df2a465f8e627'
    y=np.loadtxt(a,usecols=(0,1,2),dtype=int)
    x=np.fromfile(root/'hidden.f32',dtype='<f4').reshape(len(y),3,582).astype('float64')
    tags=sp.check_output([str(root/'tag')],input=''.join(r.split('\t',1)[1]+'\n' for r in rows).encode())
    features=np.array([list(map(int,r.split()[:5])) for r in tags.splitlines()],float)
    # Match the v2 ridge objective, keeping all 504 existing lessons.
    weights=[]
    for j,n in enumerate((6,6,3)):
        h=x[:,j,:576]
        if j==2:h=np.hstack([h,2*features])
        target=6*np.eye(n)[y[:,j]]-.08*x[:,j,576:576+n]
        avg=h.mean(axis=0)
        b=h-avg
        gram=b@b.T
        lam=.002*np.trace(gram)/len(y)
        beta=b.T@np.linalg.solve(gram+lam*np.eye(len(y)),target-target.mean(axis=0))
        offset=target.mean(axis=0)-avg@beta
        weights.extend(np.vstack([beta[:576],offset]).T)
        if j==2:weights.extend((2*beta[576:]).T)
    body=''.join(','.join(str(round(k*1e7)) for k in row)+'\n' for row in weights)
    if w.exists():assert w.read_text()==body
    else:w.write_text(body)
base=P('build/22/model')
assert digest(base/'specialist/decision.hpp')=='6726a172f816fd9e75a62cd24e3ac0c196f5c2abd712d7f4864aeee866e58866'
m=root/'model'
p=m/'build/p5'
p.mkdir(parents=True,exist_ok=True)
s=m/'specialist'
shutil.copytree(base/'specialist',s,dirs_exist_ok=True)
for name in ['q4.bin','vocab.bin','positions.hpp','weights.o','q4.o']:
    a=(base/'build/p5'/name).resolve()
    if a.exists() and not (p/name).exists():(p/name).symlink_to(a)
f=s/'decision.hpp'
v=f.read_text()
f.write_text(v[:v.index('// Compare ASCII')]+'#include "evidence.hpp"\n'+v[v.index('struct State'):])
shutil.copyfile('sgm3/evidence.hpp',s/'evidence.hpp')
rows=w.read_text().splitlines()
assert len(rows)==18 and all(len(row.split(','))==5 for row in rows[15:])
(s/'adapter.csv').write_text('\n'.join(rows[:15])+'\n')
run('python3','specialist/restore.py',cwd=m)
with (p/'adapter.hpp').open('a') as o:
    o.write('static constexpr float effect[3][5]={\n')
    for row in rows[15:]:o.write('{'+','.join((int(x)/1e7).hex()+'f' for x in row.split(','))+'},\n')
    o.write('};\n')
if '--native' in sys.argv:
    if not (p/'weights.o').exists():run('g++','-c','-o','build/p5/weights.o','specialist/weights.S',cwd=m)
    run('g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o','-o','replay',cwd=m)
print('v3 adapter',digest(w))
