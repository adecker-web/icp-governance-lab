"""Build a caller-restricted reviewer. No numeric predictions or voting results enter this fit."""
from pathlib import Path as P
import subprocess as sp, os, shutil, json, sys, re, hashlib
root=P.cwd()
target=root/'build/9/model'
art=target/'build/p5'
art.mkdir(parents=True,exist_ok=True)
def run(*cmd,**kw): sp.run(cmd,cwd=target,check=True,**kw)
shutil.copytree(root/'specialist',target/'specialist',dirs_exist_ok=True,ignore=shutil.ignore_patterns('reports'))
for k in ['vocab.bin','q4.bin','positions.hpp']:
    p=art/k
    if not p.exists():p.symlink_to(root/'build/p5'/k)
who=os.getenv('PREDICT_ID') or json.loads(P('deploy/predict/.icp/data/mappings/ic.ids.json').read_text())['governance-predict']
assert re.fullmatch(r'[0-9a-z-]+',who)
os.environ.update(SPECIALIST_ID=who,PWD=str(target),ZIG_LOCAL_CACHE_DIR=str(target/'local'),
  ZIG_GLOBAL_CACHE_DIR=str(target/'global'),OMP_NUM_THREADS=os.getenv('OMP_NUM_THREADS','6'),OPENBLAS_NUM_THREADS='1')
# Three fields denote risk family, independent check and stance. Labels cover
# dispositions, never probabilities. Changes to the rule do not retrain the critic.
cases=[
 ('0 0 0','Staged advance on the same version pair. Small step after a long observation period. No recent problems on this release. Verify service health.'),
 ('0 0 2','Short observation period. This next stage leaves little time to check service health.'),
 ('0 1 2','Release reversal. The requested deployment share decreases. Ask for incident and recovery evidence.'),
 ('0 1 2','New release, large step or missing release history. Require a recovery rehearsal.'),
 ('0 5 1','The requested release pair conflicts with the active registry state. Check deployment scope.'),
 ('0 1 2','An earlier release failure or reversal involves this version. Check incident resolution and recovery.'),
 ('0 5 2','Registry, title or starting scope is uncertain. Check the exact deployment request.'),
 ('0 0 2','Final fleet expansion removes the remaining comparison group. Request health evidence before completing deployment.')
]
texts=[
 'Engine review. Previous 2000 bp. Requested 4000 bp. Elapsed 355 minutes. Prior actions 1.',
 'Engine review. Previous 4000 bp. Requested 0 bp. Elapsed 1255 minutes. Prior actions 3.',
 'Engine review. Previous 8000 bp. Requested 10000 bp. Elapsed 35 minutes. Prior actions 4.',
 'Engine review. Previous 10000 bp. Requested 2000 bp. Elapsed 200 minutes. Prior actions 0.',
 'Engine review. Previous 6000 bp. Requested 8000 bp. Elapsed 762 minutes. Prior actions 2.'
]
def rows(prompts):
    return ''.join(f'{label}\t{p}\t{card}\n' for label,card in cases for p in prompts)
for split,prompts in [('train',texts),('check',['Engine review. Previous 4000 bp. Requested 6000 bp. Elapsed 310 minutes. Prior actions 2.'])]:
    (art/(split+'.tsv')).write_text(P('build/p5/'+split+'.tsv').read_text()+rows(prompts))
P('build/9/Cautions.mo').write_text('module { public let cards : [Text] = '+json.dumps([s for _,s in cases])+' }\n')
weights=root/'predict/adapter.csv'
if '--fit' in sys.argv:
    run('g++','-c','-o','build/p5/weights.o','specialist/weights.S')
    flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o']
    run(*flags,'-DFIT','-o','fit')
    with (art/'train.tsv').open() as t,(art/'hidden.f32').open('wb') as f:run('./fit',stdin=t,stdout=f)
    run('python3','specialist/fit.py')
    coeffs=re.findall(r'^\{(0x[^\n]+|[-]0x[^\n]+)\},$',(art/'adapter.hpp').read_text(),re.M)
    assert len(coeffs)==15
    out=''.join(','.join(str(round(float.fromhex(q[:-1])*1e7)) for q in r.split(','))+'\n' for r in coeffs)
    (target/'fit.csv').write_text(out)
    if weights.exists():assert weights.read_text()==out
    else:weights.write_text(out)
exec((root/'specialist/restore.py').read_text().replace('specialist/adapter.csv','predict/adapter.csv').replace('build/p5/adapter.hpp','build/9/model/build/p5/adapter.hpp'),{})
run('python3','specialist/build.py')
p=root/'build/critic.wasm'
shutil.copyfile(target/'build/language.wasm',p)
shutil.copyfile(p,root/'deploy/critic/critic.wasm')
print('Phase 9 critic',len((art/'train.tsv').read_text().splitlines()),'examples',hashlib.sha256(p.read_bytes()).hexdigest())
