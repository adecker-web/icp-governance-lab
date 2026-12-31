"""Train matched multiclass tool selectors on frozen SmolLM2 representations."""
import os,sys,json,hashlib,subprocess as sp,shutil
from pathlib import Path as P
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
src=P('expert42')
m=P('build/42/model')
s=m/'specialist'
out=P('build/42')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(name):return json.loads((src/(name+'.json')).read_text())
def freeze(path,b):
    if path.exists():assert path.read_bytes()==b,'Different bytes for '+str(path)
    else:path.write_bytes(b)
def save(name,rows):
    freeze(src/(name+'.json'),('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n').encode())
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
           ['specialist/native.cpp','build/p5/weights.o','-o','native42'],check=True,cwd=m)
    b=''.join(str(i)+'\t'+t+'\n' for i,t in data).encode()
    return sp.run(['./native42'],input=b,check=True,cwd=m,stdout=sp.PIPE).stdout
def ridge(x,y,alpha):
    z=x-x.mean(0)
    gram=z@z.T if len(x)<x.shape[1] else z.T@z
    a=gram+alpha*np.trace(gram)/len(gram)*np.eye(len(gram))
    v=z.T@np.linalg.solve(a,y) if len(x)<x.shape[1] else np.linalg.solve(a,z.T@y)
    return np.r_[v,-x.mean(0)@v]
import base64
def pack(v):
    return np.rint(30000*v/np.max(np.abs(v))).astype('<i2').tobytes()

def lessons():
    groups=[row.split('|') for row in (src/'tools.txt').read_text().splitlines()]
    assert len(groups)==13 and all(len(g)==12 for g in groups)
    return [[(i,t) for i,g in enumerate(groups) for t in g[a:b]] for a,b in [(0,6),(6,8),(8,10),(10,12)]]

if __name__=='__main__':
    rows=lessons()[0]
    x=np.frombuffer(forward([(1,t) for i,t in rows]),dtype='<f4').reshape(-1,576).astype('float64')
    y=np.array([i for i,t in rows])
    heads=np.stack([ridge(x,(y==i).astype('float64'),.02) for i in range(13)])
    save('router',np.rint(30000*heads/np.abs(heads).max()).astype(int).tolist())
    print(len(rows),'training prompts, 13 fitted readouts')
