"""Build an isolated Phase 7 model. Never overwrite Phase 5 source, weights or caller."""
from pathlib import Path as P
import subprocess as sp, os, shutil, itertools, json, sys, hashlib, re
root=P.cwd()
target=root/'build/7/model'
art=target/'build/p5'
art.mkdir(parents=True,exist_ok=True)
def run(*cmd,cwd=target,**kw):
    sp.run(cmd,cwd=cwd,check=True,**kw)
shutil.copytree(root/'specialist',target/'specialist',dirs_exist_ok=True,ignore=shutil.ignore_patterns('reports'))
for k in ['vocab.bin','q4.bin','positions.hpp']:
    p=art/k
    if not p.exists():p.symlink_to(root/'build/p5'/k)
who=os.getenv('RAPID_ID') or json.loads(P('deploy/rapid/.icp/data/mappings/ic.ids.json').read_text())['governance-rapid']
assert re.fullmatch(r'[a-z0-9-]+',who)
os.environ['SPECIALIST_ID']=who
os.environ.update(OMP_NUM_THREADS=os.getenv('OMP_NUM_THREADS','6'),OPENBLAS_NUM_THREADS='1')
train=P('build/p5/train.tsv').read_text().splitlines()
# The prior action can have settled on its old or new version, or be split.
# Letter names are local aliases from the full decoded IDs. Never supply the outcome or rule verdict.
def packet(state,x,y):
    return f'Engine deployment. Registry pair A to B. Current fleet {state}. Requested pair {x} to {y}. Verify the transition.'
def conflict(state,x,y):
    return x==y or ((x,y)!=('A','B') and (state=='split' or x!=state))
def label(state,x,y):
    return '0 5 1' if conflict(state,x,y) else '0 0 0'
prompts=['Update 20% of Cloud Engines to replica version 83f29e0',
         'Update 60% of Cloud Engines to replica version aa442be. Standard upgrade train.',
         'Resume deployment on the Standard Engine fleet.']
grid=list(itertools.product(['A','B','split'],'ABC','ABCD'))
for state,x,y in grid:
    for p in prompts:train.append(f'{label(state,x,y)}\t{p}\t{packet(state,x,y)}')
unknown='Engine deployment. Registry state, release pair or concurrency could not be verified.'
for p in prompts:train.append(f'0 1 2\t{p}\t{unknown}')
(art/'train.tsv').write_text('\n'.join(train)+'\n')
(art/'check.tsv').write_text(''.join(f'{label(s,x,y)}\tUpdate 80% of Cloud Engines to replica version aab45da. Check recovery before proceeding.\t{packet(s,x,y)}\n' for s,x,y in grid))
weights=root/'rapid/adapter.csv'
if '--fit' in sys.argv:
    run('g++','-c','-o','build/p5/weights.o','specialist/weights.S')
    flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o']
    run(*flags,'-DFIT','-o','fit')
    with (art/'train.tsv').open() as t,(art/'hidden.f32').open('wb') as f:run('./fit',stdin=t,stdout=f)
    run('python3','specialist/fit.py')
    rows=re.findall(r'^\{(0x[^\n]+|[-]0x[^\n]+)\},$',(art/'adapter.hpp').read_text(),re.M)
    assert len(rows)==15
    out=''.join(','.join(str(round(float.fromhex(q[:-1])*1e7)) for q in r.split(','))+'\n' for r in rows)
    (target/'fit.csv').write_text(out)
    if weights.exists():assert out==weights.read_text()
    else:weights.write_text(out)
# Restore the published coefficients using the exact Phase 5 converter.
exec((root/'specialist/restore.py').read_text().replace('specialist/adapter.csv','rapid/adapter.csv').replace('build/p5/adapter.hpp','build/7/model/build/p5/adapter.hpp'),{})
if '--fit' in sys.argv:
    run(*flags,'-o','infer')
    with (art/'check.tsv').open() as t,(art/'pred.tsv').open('w') as f:run('./infer',stdin=t,stdout=f)
    z=(art/'pred.tsv').read_text().splitlines()
    print('Synthetic variations',sum(i.startswith(label(*k)+' ') for k,i in zip(grid,z)),'of',len(grid))
os.environ.update(PWD=str(target),ZIG_LOCAL_CACHE_DIR=str(target/'zig-local'),ZIG_GLOBAL_CACHE_DIR=str(target/'zig-global'))
run('python3','specialist/build.py')
p=root/'build/analyst.wasm'
shutil.copyfile(target/'build/language.wasm',p)
shutil.copyfile(p,root/'deploy/analyst/analyst.wasm')
print('Phase 7 model',len(train),'examples',hashlib.sha256(p.read_bytes()).hexdigest())
