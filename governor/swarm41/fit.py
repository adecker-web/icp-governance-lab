"""Fit a binary readout on the fixed SSGI SmolLM2 decoder. Positive means eligible for analysis."""
import os,sys,json,hashlib,subprocess as sp,shutil
from pathlib import Path as P
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
src=P('swarm41')
m=P('build/41/model')
s=m/'specialist'
out=P('build/41')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(name):return json.loads((src/(name+'.json')).read_text())
def freeze(path,b):
    if path.exists():assert path.read_bytes()==b,'Different bytes for '+str(path)
    else:path.write_bytes(b)
def save(name,rows):
    freeze(src/(name+'.json'),('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n').encode())
def lessons():
    x=json.loads(P("guard39/training.json").read_text())
    y=json.loads(P("swarm40/extra.json").read_text())
    return [(i,t) for i in range(2) for t in x[i]+y[i]]+[(i,t) for g in read("lessons") for pair in g["pairs"] for i,t in enumerate(pair)]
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
import base64
def pack(v):
    return np.rint(30000*v/np.max(np.abs(v))).astype('<i2').tobytes()
def fit():
    rows=lessons()
    assert len(set(t.lower() for i,t in rows))==len(rows)==432
    buf=forward([(0,t) for i,t in rows],True)
    print('432 training representations',sha(buf),flush=True)
    x=np.frombuffer(buf,dtype='<f4').reshape(-1,576).astype('float64')
    y=np.array([1-2*i for i,t in rows])
    rng=np.random.Generator(np.random.PCG64(41512))
    trained=[]
    for j,g in enumerate(read('lessons')):
        for _ in range(g['count']):
            k=len(trained)
            # 192 base lessons, plus all 16 local examples weighted four times.
            idx=np.r_[rng.choice(160,96,replace=False),160+rng.choice(160,96,replace=False),np.tile(320+j*16+np.arange(16),4)]
            cols=(73*np.arange(192)+113*k)%576
            trained.append(pack(ridge(x[idx][:,cols],y[idx],(.01,.025,.06,.12)[k%4])))
    assert len(set(trained))==len(trained)==512
    v=np.frombuffer(pack(ridge(x,y,.025)),dtype='<i2').astype('int64')
    save('governor',[v.tolist()])
    freeze(src/'heads.b64',b'\n'.join(base64.b64encode(w) for w in trained)+b'\n')
    print('512 specialists and 1 governor fitted',flush=True)
if __name__=='__main__':fit()
