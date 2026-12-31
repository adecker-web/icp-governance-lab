"""Frozen v3 decoder. Native forward passes never receive the economic labels."""
from pathlib import Path as P
import hashlib,os,subprocess as sp,shutil,json,sys
os.environ.update(OMP_NUM_THREADS='7',OPENBLAS_NUM_THREADS='1')
base=P('build/23/model')
root=P('build/30')
src=base/'specialist'
def digest(b):return hashlib.sha256(b).hexdigest()
def run(args,**kw):return sp.run(args,cwd=base,check=True,**kw)
def inputs(rows):
    for r in rows:
        assert r['text'].isascii() and r['text'].isprintable() and 0<len(r['text'])<=138
    return ''.join('0 0 0\t'+r['text']+'\tEconomic review. 0 failed. Tests match.\n' for r in rows).encode()
def compile30(training):
    text=(src/'native.cpp').read_text()
    if training:
        text=text.replace('choose(st,*m);','if(f==2)std::memcpy(r.features[f],m->hidden,D*sizeof(float));choose(st,*m);')
        a=text.index('        const auto&s=r.st;')
        text=text[:a]+'        std::fwrite(r.features[2],sizeof(float),D,stdout);\n'+text[text.index('#endif',a):]
    else:
        text=text.replace('#include "decision.hpp"','#include "decision.hpp"\n#include "readout.hpp"')
        text=text.replace('choose(st,*m);','if(f==2)r.label[0]=economicAction(*m);choose(st,*m);')
        a=text.index('        const auto&s=r.st;')
        text=text[:a]+'        std::printf("%u %u %d %d %d\\n",r.st.emitted[0],r.st.emitted[1],r.st.emitted[2],r.label[0],r.st.pos);\n'+text[text.index('#endif',a):]
    (src/'native30.cpp').write_text(text)
    run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','specialist/native30.cpp','build/p5/weights.o','-o','native30'])
def check_or_save(path,body):
    if path.exists():assert path.read_bytes()==body,str(path)+' differs'
    else:path.write_bytes(body)
def infer(rows):return run(['./native30'],input=inputs(rows),stdout=sp.PIPE).stdout
if __name__=='__main__':
    dest=P('review30/action.csv')
    if '--fit' in sys.argv:
        import numpy as np
        train=json.loads(P('review30/lessons.json').read_bytes())
        assert len(train)==54 and len(set(v['text'] for v in train))==54
        compile30(True)
        raw=infer(train)
        (root/'hidden.f32').write_bytes(raw)
        print('Hidden states',digest(raw),flush=True)
        x=np.frombuffer(raw,dtype='<f4').reshape(len(train),576).astype('float64')
        y=6*np.eye(3)[[v['action'] for v in train]]
        avg=x.mean(axis=0);b=x-avg
        gram=b@b.T
        beta=b.T@np.linalg.solve(gram+.01*np.trace(gram)/len(train)*np.eye(len(train)),y-y.mean(axis=0))
        weights=np.vstack([beta,y.mean(axis=0)-avg@beta]).T
        check_or_save(dest,''.join(','.join(str(round(v*1e7)) for v in row)+'\n' for row in weights).encode())
    values=[r.split(',') for r in dest.read_text().splitlines()]
    assert len(values)==3 and all(len(r)==577 for r in values)
    (src/'action30.hpp').write_text('static constexpr float weights30[3][577]={\n'+
        ''.join('{'+','.join((int(v)/1e7).hex()+'f' for v in r)+'},\n' for r in values)+'};\n')
    shutil.copyfile('review30/readout.hpp',src/'readout.hpp')
    print('Action readout',digest(dest.read_bytes()),flush=True)
    if '--test' in sys.argv:
        test=json.loads(P('review30/challenge.json').read_bytes())
        assert not {r['text'] for r in test}&{r['text'] for r in json.loads(P('review30/lessons.json').read_bytes())}
        compile30(False)
        pred=[list(map(int,r.split())) for r in infer(test).decode().splitlines()]
        assert len(pred)==len(test) and all(len(p)==5 and p[4]<224 for p in pred)
        check_or_save(P('review30/outputs.json'),(json.dumps(pred,indent=1)+'\n').encode())
        print('Native economic challenge',len(pred),'decisions')
