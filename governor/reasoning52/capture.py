"""Cache shared prefixes. Both decoder arms start at the certified Gen 2 checkpoint."""
from cards import *
import numpy as np,sys,subprocess as sp,os
sys.path.insert(0,'gen51')
import data, infer
flags=['g++','-std=c++20','-O3','-ffp-contract=off','-msse4.1','-fopenmp']

def prepare():
    if not Path('build/51/tuned.o').exists():infer.install()
    assert sha(Path('build/51/gen2.bin').read_bytes())=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    body=Path('specialist/transformer.hpp').read_text()
    marker='quant(a,gate,FF);w=linear(y,w,a,FF,D);'
    assert body.count(marker)==1
    body=body.replace('struct Transformer {','struct Transformer {float tap[FF],pre[D];')
    body=body.replace(marker, marker+"""
            if(l==L-1){
                for(int j=0;j<FF;j++)tap[j]=gate[j];
                for(int j=0;j<D;j++)pre[j]=x[j]+y[j];
            }""")
    (out/'transformer.hpp').write_text(body)
    (out/'codec.hpp').write_bytes(Path('specialist/codec.hpp').read_bytes())
    sp.run(flags+['-Ibuild/52','-Ibuild/p5',src/'capture.cpp','build/51/tuned.o','-o',out/'capture'],check=True)

def bank(name,labels):
    b=sp.check_output([out/'capture'],input=('\n'.join(labels)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='7'))
    x=np.frombuffer(b,dtype='<f4').reshape(len(labels),2688)
    assert np.isfinite(x).all()
    # Gen 2's existing query implementation checks all 512 bits on every prompt.
    data.out=Path('build/51')
    lock=data.out/'inference.lock'
    lock.mkdir()
    try:
        bits=data.department_inputs('forward',x[:,2112:])
    finally:
        lock.rmdir()
    states=x[:,:2112].tobytes()+bits.tobytes()
    (out/(name+'.features')).write_bytes(states)
    print(name,len(labels),'prefixes',sha(states),flush=True)
    return states

if __name__=='__main__':
    prepare()
    bank('fit',headers(False))
