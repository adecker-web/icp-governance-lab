"""Build the separate C++ review worker with a class-balanced output fit."""
import os, shutil, subprocess, json, re, sys, hashlib
from pathlib import Path as P
import numpy as np

root=P.cwd()
work=root/'build/8/model'
art=work/'build/p5'
art.mkdir(exist_ok=True,parents=True)
shutil.copytree(root/'specialist',work/'specialist',dirs_exist_ok=True,ignore=shutil.ignore_patterns('reports'))
shutil.copyfile(root/'hybrid/decision.hpp',work/'specialist/decision.hpp')
exec((root/'specialist/restore.py').read_text().replace('build/p5/adapter.hpp','build/8/model/build/p5/general.hpp'),{})
for k in ['vocab.bin','q4.bin','positions.hpp']:
    p=art/k
    if not p.exists():p.symlink_to(root/'build/p5'/k)
cid=os.getenv('HYBRID_ID') or json.loads(P('deploy/hybrid/.icp/data/mappings/ic.ids.json').read_text())['governance-hybrid']
assert re.fullmatch(r'[0-9a-z-]+',cid)
os.environ.update(PWD=str(work),SPECIALIST_ID=cid,ZIG_LOCAL_CACHE_DIR=str(work/'local'),ZIG_GLOBAL_CACHE_DIR=str(work/'global'))
os.environ['OMP_NUM_THREADS']=os.getenv('OMP_NUM_THREADS','6')
def run(*args,**kw):subprocess.run(args,cwd=work,check=True,**kw)

# Only equality is relevant to this transition task. No historical proposal, ID,
# release hash, title, execution result, or computed rule output is an input here.
prompt='Review a Standard Engine transition.'
base=P('build/p5/train.tsv').read_text().splitlines()
cases=[]
for state in ['A','B','split']:
    for old in 'ABC':
        # C means a third old version. D means a distinct unseen new version.
        for new in ('ABCD' if old=='C' else 'ABD'):
            allowed=(old!=new and ((old,new)==('A','B') or old==state))
            label='0 0 0' if allowed else '0 5 1'
            evidence=f'Engine deployment. Registry pair A to B. Current fleet {state}. Requested pair {old} to {new}. Verify the transition.'
            cases.append(f'{label}\t{prompt}\t{evidence}')
cases.append(f'0 1 2\t{prompt}\tEngine deployment. Registry state, release pair or concurrency could not be verified.')
assert len(cases)==31 and sum(s.startswith('0 0 0') for s in cases)==6
(art/'train.tsv').write_text('\n'.join(base+cases)+'\n')
(art/'check.tsv').write_text('\n'.join(cases)+'\n'+P('build/p5/check.tsv').read_text())
dest=root/'hybrid/adapter.csv'
if '--fit' in sys.argv:
    run('g++','-c','-o','build/p5/weights.o','specialist/weights.S')
    flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o']
    run(*flags,'-DFIT','-o','fit')
    with (art/'train.tsv').open() as t,(art/'hidden.f32').open('wb') as f:run('./fit',stdin=t,stdout=f)
    y=np.loadtxt(art/'train.tsv',usecols=(0,1,2),dtype=int)
    x=np.fromfile(art/'hidden.f32',dtype='<f4').reshape(len(y),3,582).astype('float64')
    # Give compatible and conflicting engine transitions equal aggregate weight.
    weights=np.ones(len(y))
    weights[len(base):]=np.select([y[len(base):,2]==0,y[len(base):,2]==1],[15/6,15/24],default=1.)
    rows=[]
    for j,m in enumerate((6,6,3)):
        h=x[:,j,:576]
        target=6*np.eye(m)[y[:,j]]-.08*x[:,j,576:576+m]
        center=lambda z: np.average(z,axis=0,weights=weights)
        scale=np.sqrt(weights)[:,None]
        a=(h-center(h))*scale
        gram=a@a.T
        lam=0.00001*np.trace(gram)/len(y)
        w=a.T@np.linalg.solve(gram+lam*np.eye(len(y)),(target-center(target))*scale)
        bias=center(target)-center(h)@w
        rows+=list(np.vstack([w,bias]).T)
    text=''.join(','.join(str(round(float(q)*1e7)) for q in r)+'\n' for r in rows)
    (work/'refit.csv').write_text(text)
    if dest.exists():assert text==dest.read_text()
    else:dest.write_text(text)
exec((root/'specialist/restore.py').read_text().replace('specialist/adapter.csv','hybrid/adapter.csv').replace('build/p5/adapter.hpp','build/8/model/build/p5/adapter.hpp'),{})
if '--fit' in sys.argv:
    run(*flags,'-o','infer')
    with (art/'check.tsv').open() as t,(art/'pred.tsv').open('w') as f:run('./infer',stdin=t,stdout=f)
    data=(art/'pred.tsv').read_text().splitlines()
    assert len(data)==44
    print('Transition checks',sum(p.startswith(r[:5]+' ') for p,r in zip(data,cases)),'of 31')
    print('Minimum engine stance margin',min(int(p.split()[5]) for p in data[:31]))
run('python3','specialist/build.py')
out=root/'build/reviewer.wasm'
shutil.copyfile(work/'build/language.wasm',out)
shutil.copyfile(out,root/'deploy/reviewer/reviewer.wasm')
print('Reviewer',hashlib.sha256(out.read_bytes()).hexdigest())
