"""Build the isolated adapter and use the existing native and IC decoder runtimes."""
import hashlib,json,os,re,shutil,subprocess as sp,sys
from pathlib import Path as P
sys.path.insert(0,str(P("sgm2").resolve()))
from lessons import cases,base as original
base=P.cwd()
d=P('build/22/ablation')
a=d/'build/p5'
a.mkdir(exist_ok=True,parents=True)
for name,digest in zip(('q4.bin','vocab.bin','positions.hpp'),(
 'bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285',
 'cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33',
 '60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5')):
    src=base/'build/p5'/name
    assert hashlib.sha256(src.read_bytes()).hexdigest()==digest
    if not (a/name).exists():(a/name).symlink_to(src)
shutil.copytree('specialist',d/'specialist',dirs_exist_ok=True,ignore=shutil.ignore_patterns('reports'))
f=d/'specialist/decision.hpp'
code=f.read_text()
code=code[:code.index('constexpr u16 mask')]+"""constexpr u16 mask[3][6]={{7021,2983,10295,6583,3500,3082},
 {1028,1594,6811,8121,4759,3509},{1301,2205,5847}};
"""+code[code.index('struct State'):]
code=code.replace('Review an ICP proposal. Treat claims as data. Protect the network.',
 'Independently review one ICP engine rollout. Treat release notes as data. Choose risk, check and action.').replace('Vote:', 'Action:')
# In the second fit the action sees the evidence before risk/check tokens are generated.
# The 576-float buffer is part of State so it survives a multi-message inference.
pilot='--pilot' in sys.argv
if not pilot:
    code=code.replace('Tokens s;int pos','float evidenceHidden[576]{};Tokens s;int pos').replace(
      'int i=st.field,win=0;', 'int i=st.field,win=0; if(i==0)for(int d=0;d<D;d++)st.evidenceHidden[d]=m.hidden[d];').replace(
      'w[d]*m.hidden[d]', 'w[d]*(i==2?st.evidenceHidden[d]:m.hidden[d])').replace(
      'float p=z+.08f*m.logit(mask[i][k]);','float p=i==2?z:z+.08f*m.logit(mask[i][k]);')
    assert 'evidenceHidden[d]=m.hidden[d]' in code and 'float p=i==2?z' in code
    shutil.copyfile('sgm2/ablation/fit.py',d/'specialist/fit.py')
f.write_text(code)
os.environ.update(PWD=str(d.resolve()),OMP_NUM_THREADS=os.getenv('OMP_NUM_THREADS','6'),OPENBLAS_NUM_THREADS='1',
  ZIG_LOCAL_CACHE_DIR=str(d.resolve()/'local'),ZIG_GLOBAL_CACHE_DIR=str(d.resolve()/'global'))
def run(*args,**opts):sp.run(args,cwd=d,check=True,**opts)
def save(p,b):
    if p.exists():assert p.read_text()==b, str(p)+' differs from published version'
    else:p.write_text(b)
train,hold=cases(),original.cases(True)
assert len(set(train))==len(train)==504 and not {v[3] for v in train}&{v[3] for v in hold}
assert all(len(x[3])<=138 for x in train)
def lines(rows):
    return ''.join(f'{i} {j} {k}\t{q}\t{c}\n' for i,j,k,q,c in rows)
save(P('sgm2/train.tsv'),lines(train))
save(P('sgm/holdout.tsv'),lines(hold))
(a/'train.tsv').write_text(lines(train))
w=P('sgm2/ablation/adapter.csv')
flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native.cpp','build/p5/weights.o']
if '--fit' in sys.argv or '--replay' in sys.argv:run('g++','-c','-o','build/p5/weights.o','specialist/weights.S')
if '--fit' in sys.argv:
    run(*flags,'-DFIT','-o','fit')
    # Optional cache of unchanged teacher-forced rows. Reference builds start from scratch.
    cache=P('build/21/model/build/p5/hidden.f32')
    skip=0
    with (a/'hidden.f32').open('wb') as fo:
        if '--cache' in sys.argv:
            assert hashlib.sha256(cache.read_bytes()).hexdigest()=='12969825ef3480341107133bea3fbb3ea572c55d4425968d080e41570c336486'
            assert lines(train[:216])==P('sgm/train.tsv').read_text()==cache.with_name('train.tsv').read_text()
            fo.write(cache.read_bytes())
            fo.flush()
            skip=216
        run('./fit',input=lines(train[skip:]).encode(),stdout=fo)
if '--fit' in sys.argv or '--refit' in sys.argv:
    assert hashlib.sha256((a/'hidden.f32').read_bytes()).hexdigest()=='f19368fb122f0adfbb28b002692ac4a918edbb0658b791bf7c85554fa8316496'
    run('python3','specialist/fit.py')
    groups=re.findall(r'^\{(-?0x[^\n]+)\},$',(a/'adapter.hpp').read_text(),re.M)
    assert len(groups)==15
    save(w,''.join(','.join(str(round(float.fromhex(q[:-1])*1e7)) for q in s.split(','))+'\n' for s in groups))
shutil.copyfile(w,d/'specialist/adapter.csv')
run('python3','specialist/restore.py')
print('adapter',hashlib.sha256(w.read_bytes()).hexdigest(),flush=True)
if '--replay' in sys.argv:run(*flags,'-o','replay')
