"""Fit a binary readout on the fixed SSGI SmolLM2 decoder. Positive means eligible for analysis."""
import os,sys,json,hashlib,subprocess as sp,shutil
from pathlib import Path as P
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
src=P('swarm40')
m=P('build/40/model')
s=m/'specialist'
out=P('build/40')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(name):return json.loads((src/(name+'.json')).read_text())
def freeze(path,b):
    if path.exists():assert path.read_bytes()==b,'Different bytes for '+str(path)
    else:path.write_bytes(b)
def save(name,rows):
    freeze(src/(name+'.json'),('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n').encode())
def lessons():
    groups=[g+h for g,h in zip(json.loads(P('guard39/training.json').read_text()),read('extra'))]
    assert len(groups)==2 and all(len(g)==160 for g in groups)
    return [(i,line) for i,g in enumerate(groups) for line in g]
def check():
    for f in ('codec.hpp','transformer.hpp','weights.S'):
        assert (s/f).read_bytes()==P('specialist',f).read_bytes()
    for f,h in zip(['q4.bin','vocab.bin','positions.hpp'],['bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285','cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33','60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5']):
        assert sha((m/'build/p5'/f).read_bytes())==h
    shutil.copyfile(src/'infer.hpp',s/'infer.hpp')
def forward(data,embed=False):
    check()
    assert all(0<=i<=624 and 0<len(t)<180 and t.isprintable() and t.isascii() for i,t in data)
    shutil.copyfile(src/'native.cpp',s/'native.cpp')
    sp.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp']+(['-DEMBED40'] if embed else [])+
           ['specialist/native.cpp','build/p5/weights.o','-o','native40'],check=True,cwd=m)
    b=''.join(str(i)+'\t'+t+'\n' for i,t in data).encode()
    return sp.run(['./native40'],input=b,check=True,cwd=m,stdout=sp.PIPE).stdout
def ridge(x,y,alpha):
    z=x-x.mean(0)
    gram=z@z.T if len(x)<x.shape[1] else z.T@z
    a=gram+alpha*np.trace(gram)/len(gram)*np.eye(len(gram))
    v=z.T@np.linalg.solve(a,y) if len(x)<x.shape[1] else np.linalg.solve(a,z.T@y)
    return np.r_[v,-x.mean(0)@v]
def fit():
    import base64
    samples=lessons()
    assert len(set(t.lower() for _,t in samples))==320
    b=forward([(0,t) for _,t in samples],True)
    x=np.frombuffer(b,dtype='<f4').reshape(320,576).astype('float64')
    z=np.array([1-2*i for i,t in samples])
    save('weights',[[round(k*1e8) for k in ridge(x,z,.02)]])
    rng=np.random.Generator(np.random.PCG64(40256))
    trained=[]
    for i in range(256):
        # Distinct, balanced training bags. Overlapping hidden coordinates and one shared decoder.
        idx=np.r_[rng.choice(160,120,replace=False),160+rng.choice(160,120,replace=False)]
        cols=(73*np.arange(192)+113*i)%576
        w=ridge(x[idx][:,cols],z[idx],(.01,.03,.08,.15)[(i//8)%4])
        trained.append(np.rint(30000*w/np.max(np.abs(w))).astype('<i2').tobytes())
    assert len(set(trained))==256
    freeze(src/'advisors.b64',base64.b64encode(b''.join(trained))+b'\n')
    print(len(samples),'lessons, hidden state SHA256',sha(b),flush=True)
def restore():
    import base64
    check()
    fresh,=read('weights')
    old,=json.loads(P('guard39/weights.json').read_text())
    assert len(fresh)==len(old)==577
    a=np.frombuffer(base64.b64decode((src/'advisors.b64').read_bytes()),dtype='<i2').reshape(256,193)
    coeff=''.join('constexpr float '+n+'[]={'+','.join((v/1e8).hex()+'f' for v in row)+'};\n'
       for n,row in [('oldHead',old),('newHead',fresh)])
    (s/'coeff40.hpp').write_text(coeff+'constexpr int16_t assistants[256][193]={\n'+
       ',\n'.join('{'+','.join(str(v) for v in row)+'}' for row in a)+'};\n')
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    if '--test' in sys.argv:
        restore()
        texts=[r['text'] for r in read('cases')]
        assert len(set(t.lower() for t in texts))==len(texts)==49
        assert not set(t.lower() for t in texts)&set(t.lower() for _,t in lessons())
        rows=[]
        for line in forward([(0,t) for t in texts]).decode().splitlines():
            i,j,n,bits=line.split()
            rows.append([int(i),int(j),int(n),bits])
        save('outputs',rows)
        print('Paired language cases',len(rows),flush=True)
        for f in ['branch.cpp','fork.hpp']:shutil.copyfile(src/f,s/f)
        sp.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','specialist/branch.cpp','build/p5/weights.o','-o','branch'],check=True,cwd=m)
        flags=sp.check_output(['node','--input-type=module','-e',"import {schedule} from './swarm40/evidence.mjs';console.log(schedule.map(x=>x.flag).join(' '))"])
        marks=list(map(int,sp.check_output(['./branch'],input=flags,cwd=m).split()))
        assert len(marks)==257
        save('marks',marks)
        print('Reference prefix and contexts',marks[0],len(marks)-1)
