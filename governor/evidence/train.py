"""Fit only an additive decision layer on a frozen quantized C++ SmolLM2 decoder."""
from pathlib import Path as P
import os,sys,shutil,subprocess as sp,re,json
from sample import rows
root=P.cwd()
d=root/'build/10/model'
a=d/'build/p5'
a.mkdir(parents=True,exist_ok=True)
shutil.copytree('specialist',d/'specialist',dirs_exist_ok=True,ignore=shutil.ignore_patterns('reports'))
for f in ('q4.bin','positions.hpp','vocab.bin'):
    if not (a/f).exists():(a/f).symlink_to(root/'build/p5'/f)
os.environ.update(PWD=str(d),OMP_NUM_THREADS=os.getenv('OMP_NUM_THREADS','6'),OPENBLAS_NUM_THREADS='1',
  ZIG_LOCAL_CACHE_DIR=str(d/'local'),ZIG_GLOBAL_CACHE_DIR=str(d/'global'))
def run(*cmd,**kw):sp.run(cmd,cwd=d,check=True,**kw)
def line(code,x):return code+'\t'+x['prompt']+'\t'+x['context']+'\n'
early=[x for x in rows if x['known'] and x['split']=='early']
later=[x for x in rows if x['known'] and x['split']=='later']
# Retain all earlier engines, both failures, and a systematic sample of routine node upgrades.
train=[x for x in early if x['group']==3 or x['failed'] or x['id']%19==0]
assert max(x['id'] for x in train)<144179
print('Real cases',len(train),'failures',sum(x['failed'] for x in train),flush=True)
lines=[line('1 5 1' if x['failed'] else '0 0 0',x) for x in train]
# Matched contrasting packets teach conflicts and explicit uncertainty.
# Synthetic examples never count as outcomes or enter probability fitting.
for i in (142643,143670):
    x=next(x for x in train if x['id']==i)
    for n in [1,2,3,4]:
        for conflict in [False,True]:
            if i==142643:
                count=int(conflict)
                fact=f'API boundary deployment. Requested nodes {n}. Listed {n-count}. Absent {count}.'
            else:
                pair='B to C' if conflict else 'A to B'
                fact=f'Standard engine. Current A to B at {n*2000} bp. Request {pair} at {(n+1)*2000} bp.'
            lines.append(line('1 5 1' if conflict else '0 0 0',dict(prompt=x['prompt'],context=fact)))
    for warning in ('Emergency recovery after service interruption.','Rollback after a reported regression.',
                    'Investigation in progress. Pause this update.','Maintenance failed on the prior deployment.'):
        fact='API boundary deployment. Requested nodes 1. Listed 1. Absent 0.' if i==142643 else 'Standard engine. Current A to B at 2000 bp. Request A to B at 4000 bp.'
        lines.append(line('2 1 2',dict(prompt=warning+' '+x['title'],context=fact)))
(a/'train.tsv').write_text(''.join(lines))
(a/'test.tsv').write_text(''.join(line('0 0 0',x) for x in later))
w=P('evidence/adapter.csv')
flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o']
if '--fit' in sys.argv or '--replay' in sys.argv:run('g++','-c','-o','build/p5/weights.o','specialist/weights.S')
if '--fit' in sys.argv:
    run(*flags,'-DFIT','-o','fit')
    with (a/'train.tsv').open() as fi,(a/'hidden.f32').open('wb') as fo:run('./fit',stdin=fi,stdout=fo)
    run('python3','specialist/fit.py')
    groups=re.findall(r'^\{(0x[^\n]+|[-]0x[^\n]+)\},$',(a/'adapter.hpp').read_text(),re.M)
    assert len(groups)==15
    csv=''.join(','.join(str(round(float.fromhex(q[:-1])*1e7)) for q in s.split(','))+'\n' for s in groups)
    if w.exists():assert csv==w.read_text()
    else:w.write_text(csv)
exec(P('specialist/restore.py').read_text().replace('specialist/adapter.csv','evidence/adapter.csv').replace('build/p5/adapter.hpp','build/10/model/build/p5/adapter.hpp'),{})
if '--replay' in sys.argv:
    run(*flags,'-o','replay')
    with (a/'test.tsv').open() as fi,(a/'answers').open('w') as fo:run('./replay',stdin=fi,stdout=fo)
    out=(a/'answers').read_text().splitlines()
    assert len(out)==len(later)
    text='id,risk,check,stance,riskMargin,checkMargin,margin,tokens\n'+''.join(str(x['id'])+','+s.replace(' ',',')+'\n' for x,s in zip(later,out))
    p=P('evidence/replay.csv')
    if p.exists():assert p.read_text()==text
    else:p.write_text(text)
if '--native' not in sys.argv:
    who=os.getenv('EVIDENCE_ID') or json.loads(P('deploy/evidence/.icp/data/mappings/ic.ids.json').read_text())['governance-evidence']
    os.environ['SPECIALIST_ID']=who
    run('python3','specialist/build.py')
    for p in ('build/reader.wasm','deploy/reader/reader.wasm'):shutil.copyfile(d/'build/language.wasm',p)
