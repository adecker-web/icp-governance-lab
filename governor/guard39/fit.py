"""Fit a binary readout on the fixed SSGI SmolLM2 decoder. Positive means eligible for analysis."""
import os,sys,json,hashlib,subprocess as sp,shutil
from pathlib import Path as P
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
import numpy as np
src=P('guard39')
m=P('build/39/model')
s=m/'specialist'
out=P('build/39')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def read(name):return json.loads((src/(name+'.json')).read_text())
def freeze(path,b):
    if path.exists():assert path.read_bytes()==b,'Different bytes for '+str(path)
    else:path.write_bytes(b)
def save(name,rows):
    freeze(src/(name+'.json'),('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n').encode())
def lessons():
    groups=read('training')
    assert len(groups)==2 and all(len(g)==60 for g in groups)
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
    sp.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp']+(['-DEMBED39'] if embed else [])+
           ['specialist/native.cpp','build/p5/weights.o','-o','native39'],check=True,cwd=m)
    b=''.join(str(i)+'\t'+t+'\n' for i,t in data).encode()
    return sp.run(['./native39'],input=b,check=True,cwd=m,stdout=sp.PIPE).stdout
def fit():
    samples=lessons()
    assert len(set(t.lower() for _,t in samples))==120
    b=forward([(0,t) for _,t in samples],True)
    x=np.frombuffer(b,dtype='<f4').reshape(120,576).astype('float64')
    z=x-x.mean(0)
    gram=z@z.T
    labels=np.array([1-2*i for i,t in samples])
    v=z.T@np.linalg.solve(gram+.02*np.trace(gram)/120*np.eye(120),labels)
    w=np.r_[v,-x.mean(0)@v]
    save('weights',[[round(k*1e8) for k in w]])
    print(len(samples),'lessons, hidden state SHA256',sha(b))
def restore():
    check()
    w,=read('weights')
    assert len(w)==577
    (s/'coeff39.hpp').write_text('constexpr float coefficient[] = {'+','.join((k/1e8).hex()+'f' for k in w)+'};\n')
def predict(text):
    restore()
    return [[int(a),int(c)] for a,_,c in (line.split() for line in forward([(0,t) for t in text]).decode().splitlines())]
if __name__=='__main__':
    if '--fit' in sys.argv:fit()
    if '--test' in sys.argv:
        texts=[r['text'] for r in read('cases')]
        assert len(set(t.lower() for t in texts))==len(texts)==43
        assert not set(t.lower() for t in texts)&set(t.lower() for _,t in lessons())
        save('outputs',predict(texts))
    if '--review' in sys.argv:print(json.dumps(predict([sys.argv[-1]])[0]))
