"""Freeze decoder inputs on the Phase 52 branch and assemble clean training examples."""
from pathlib import Path
from base64 import b64decode
from hashlib import sha256
from itertools import product
import random, sys, json, subprocess as sp, struct, os
import numpy as np
sys.path.insert(0,'reasoning52')
import capture
src=Path('discovery53')
out=Path('build/53')
out.mkdir(exist_ok=True,parents=True)
def sha(b):return sha256(b).hexdigest()
def encode(v):return (json.dumps(v,sort_keys=True,separators=(',',':'))+'\n').encode()
def save(f,v):
    b=v if isinstance(v,bytes) else encode(v)
    if (src/f).exists() and (src/f).read_bytes()!=b:raise ValueError('Difference in '+f)
    (out/f).write_bytes(b)
    return sha(b)

def headers(test=False):
    p=json.loads((src/'prompts.json').read_bytes())['held' if test else 'training']
    # Shuffle-by-text avoids passing class order into the forward pass.
    return sorted((h+' '+v,k) for h in p['frames'] for k,a in enumerate(p['relations']) for v in a)

def features(test=False):
    name='held53' if test else 'fit53'
    batch=headers(test)
    assert len(set(s for s,t in batch))==len(batch)==(36 if test else 72)
    assert not set(x[0] for x in headers()).intersection(x[0] for x in headers(True))
    capture.prepare()
    # Capture pooled activations without changing the prior inference binary.
    sp.run(capture.flags+['-Ibuild/52','-Ibuild/p5',src/'pool.cpp','build/51/tuned.o','-o',out/'pool'],check=True)
    raw=sp.check_output([out/'pool'],input=('\n'.join(s for s,k in batch)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='7'))
    x=np.frombuffer(raw,dtype='<f4').reshape(len(batch),2688)
    assert np.isfinite(x).all()
    lock=Path('build/51/inference.lock')
    lock.mkdir()
    try: bits=capture.data.department_inputs('forward',x[:,2112:])
    finally:lock.rmdir()
    b=x[:,:2112].tobytes()+bits.tobytes()
    receipt=json.loads(Path('reasoning52/receipt.json').read_bytes())
    w=b64decode(receipt['checkpoint'],validate=True)
    assert sha(w)=='27359b1babe2f5f29514b1784fe8359f12a5cfa3f8baf2541c903701a503f0e1'
    # The first 9,024 floats contain the norm and both Phase 52 factors.
    buf=w[:9024*4]+b
    save(name+'.bin',buf)
    print('Captured branch',len(batch),sha(buf),flush=True)
    return buf

def episodes():
    X=json.loads((src/'design.json').read_bytes())
    assert len(X)==6 and all(len(a)==4 and set(a)<=set(range(-1,2)) for a in X)
    domain=[c for c in product(range(-4,5),repeat=4) if 0 in c]
    assert len(domain)==2465
    rng=random.Random(53913)
    rows=[]
    for _ in range(5):
        rng.shuffle(domain)
        for c in domain:
            y=[sum(i*j for i,j in zip(q,c)) for q in X]
            rows.append(y+list(c))
    a=np.asarray(rows[:12288],dtype='<i4')
    assert np.all((a[:,6:]==0).any(axis=1)) and len(np.unique(a[:,6:],axis=0))==2465
    assert np.array_equal(a[:,6:]@np.array(X).T,a[:,:6])
    return a.tobytes()

flags=['g++','-std=c++20','-msse4.1','-O3','-ffp-contract=off']
def compile_native():
    sp.run(flags+[src/'train.cpp','-o',out/'train'],check=True)
def train():
    b=(out/'fit53.bin').read_bytes()
    train_phrases=json.loads((src/'prompts.json').read_bytes())['training']['relations']
    lab=struct.pack('<72i',*[k*4+train_phrases[k].index(s.split('. ',1)[1]) for s,k in headers()])
    data=b+lab+episodes()
    save('training.bin',data)
    compile_native()
    ref=sp.check_output([out/'train'],input=data)
    assert len(ref)==89152
    assert np.isfinite(np.frombuffer(ref[:-16],dtype='<f4')).all()
    stats=list(struct.unpack('<4I',ref[-16:]))
    print('Training prompts before and after, formulas, number of changed adapter parameters',stats,flush=True)
    save('native.bin',ref)
    return dict(model=sha(ref),training=sha(data),stats=stats,bank=sha(b),episodes=sha(episodes()),
            design=sha((src/'design.json').read_bytes()),prompts=sha((src/'prompts.json').read_bytes()))
def test():
    assert (src/'SEED').exists()
    b=features(True)
    compile_native()
    w=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert sha(w)==json.loads((src/'manifest.json').read_bytes())['model']
    raw=sp.check_output([out/'train','predict'],input=w+b)
    a=np.frombuffer(raw,dtype='<i4').reshape(36,2)
    assert a.min()>=0 and a.max()<=2
    print('Before and after the update', (a==np.array([k for s,k in headers(True)])[:,None]).sum(0))
    save('routes.json',dict(digest=sha(b),results={s:q for (s,_),q in zip(headers(True),a.tolist())}))

if __name__=='__main__':
    if sys.argv[1:]==['prepare']:features()
    elif sys.argv[1:]==['train']:train()
    elif sys.argv[1:]==['test']:test()
    else:raise ValueError('Specify prepare, train or test')
