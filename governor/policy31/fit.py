"""Read only public lessons and the Phase 23 decoder to fit both new heads."""
from pathlib import Path as P
import os,sys,shutil,json,hashlib,subprocess as sp
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
base=P('build/23/model')
build=P('build/31')
build.mkdir(exist_ok=True,parents=True)
src=base/'specialist'
context='Economic review. 0 failed. Tests match.'
# Topic annotations for the eighteen inherited three-example lessons, in their original order.
previous=[2,1,0,2,2,0,0,4,1,2,5,4,3,2,1,3,0,4]
def read(f):return json.loads(P(f).read_bytes())
def lessons():
    old=read('review30/lessons.json')
    assert len(old)==3*len(previous)
    return [dict(row,topic=previous[i//3]) for i,row in enumerate(old)]+read('policy31/lessons.json')
def forward(mode,rows):
    data=[]
    for row in rows:
        x=row['text']
        assert x.isascii() and x.isprintable() and 0<len(x)<=165
        data.append(x+'\n')
    shutil.copyfile('policy31/native.cpp',src/'native31.cpp')
    flags=['-DFIT31'] if mode=='fit' else []
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',*flags,
            'specialist/native31.cpp','build/p5/weights.o','-o','native31'],cwd=base,check=True)
    return sp.run(['./native31'],input=''.join(data).encode(),cwd=base,stdout=sp.PIPE,check=True).stdout
def confirm(p,b):
    if p.exists():assert p.read_bytes()==b,'Different bytes for '+str(p)
    else:p.write_bytes(b)
def fit():
    train=lessons()
    assert len(train)==len({r['text'] for r in train})==144
    raw=forward('fit',train)
    print('Training states',hashlib.sha256(raw).hexdigest(),flush=True)
    x=np.frombuffer(raw,dtype='<f4').reshape(len(train),576).astype('float64')
    mean=x.mean(axis=0)
    z=x-mean
    gram=z@z.T
    reg=.01*np.trace(gram)/len(train)
    y=6*np.hstack([np.eye(n)[[r[k] for r in train]] for k,n in [('action',3),('topic',6)]])
    beta=z.T@np.linalg.solve(gram+reg*np.eye(len(train)),y-y.mean(axis=0))
    weights=np.vstack([beta,y.mean(axis=0)-mean@beta]).T
    body=''.join(','.join(str(round(v*1e7)) for v in row)+'\n' for row in weights).encode()
    confirm(P('policy31/weights.csv'),body)
    print('Two heads',hashlib.sha256(body).hexdigest())
def restore():
    for path,name,n in [('review30/action.csv','weights30',3),('policy31/weights.csv','weights31',9)]:
        a=[r.split(',') for r in P(path).read_text().splitlines()]
        assert len(a)==n and all(len(r)==577 for r in a)
        (src/('action30.hpp' if n==3 else 'weights31.hpp')).write_text(
            'static constexpr float '+name+'['+str(n)+'][577]={\n'+
            ''.join('{'+','.join((int(v)/1e7).hex()+'f' for v in row)+'},\n' for row in a)+'};\n')
    shutil.copyfile('review30/readout.hpp',src/'readout.hpp')
    shutil.copyfile('policy31/heads.hpp',src/'heads.hpp')
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    restore()
    if '--test' in sys.argv:
        rows=read('policy31/cases.json')
        assert len(rows)==len(set(r['text'] for r in rows))==40
        assert not {r['text'] for r in rows}&{r['text'] for r in lessons()}
        outputs=[list(map(int,line.split())) for line in forward('test',rows).decode().splitlines()]
        assert len(outputs)==40 and all(len(y)==4 for y in outputs)
        confirm(P('policy31/outputs.json'),(json.dumps(outputs,indent=1)+'\n').encode())
        print('Native predictions',len(outputs))
