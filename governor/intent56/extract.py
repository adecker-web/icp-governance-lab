"""Frozen forward passes. No test data affect preprocessing, fitting or lesson selection."""
import json, sys, re, os, struct, runpy
import subprocess as sp
from hashlib import sha256
from pathlib import Path
import numpy as np
sys.path.insert(0,'semantics54')
import features as f

src,out=Path('intent56'),Path('build/56')
out.mkdir(parents=True,exist_ok=True)
def rows():
    g=json.loads((src/'lexicon.json').read_bytes())
    assert len(g)==16 and all(list(map(len,k))==[8,4,3,3] for k in g)
    splits=[{s:y for y,v in enumerate(g) for s in v[j]} for j in range(4)]
    texts=[s for k in g for v in k for s in v]
    assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) for s in texts)
    assert len(set(texts))==288
    old=set()
    for d in ['semantics54/training','semantics54/primary','semantics54/transfer',
              'active55/pool','active55/related','active55/distant']:
        old.update(' '.join(s.lower().split()) for v in json.loads(Path(d+'.json').read_bytes()).values() for s in v)
    assert len(old)==432 and old.isdisjoint(set(splits[2])|set(splits[3]))
    return splits

def role(k):
    return 0 if k<8 else 1 if k<10 else 2

def prompt(s,t):
    return ['Review this proposal. After handover, permit the '+s+'.',
            'Review this proposal. After handover, '+s+' the request.',
            'Review this transfer. The claim '+s+' the limit.'][t]

def unit(x):
    v=x.astype('float64')
    n=np.sqrt((v*v).sum(axis=1,keepdims=True))
    assert np.isfinite(n).all() and min(n)>0
    return np.round(v/n,7).astype('<f4')

def letters(s):
    v=np.zeros(512)
    def add(key,w):
        i=int.from_bytes(sha256(key.encode()).digest()[:4],'little')
        v[i%512]+=w if i&512 else -w
    for word,n in f.terms(s):
        if n<=2:add('w'+word,4 if n==1 else 1)
    for w in s.split():
        t='^'+w+'$'
        for i in range(len(t)-2):add('c'+t[i:i+3],1)
    return v

def extract(part):
    assert part in ('train','held')
    train=part=='train'
    if not train:assert (src/'receipt.json').exists()
    splits=rows()
    pairs=[(s,role(k)) for v in (splits[:2] if train else splits[2:]) for s,k in sorted(v.items())]
    prompts=[prompt(s,t) for s,t in pairs]
    assert all(len(p.encode())<=138 for p in prompts)
    f.compile_reader()
    x=np.frombuffer(sp.check_output([f.out/'pool'],input=('\n'.join(prompts)+'\n').encode(),
                    env=dict(os.environ,OMP_NUM_THREADS='7')),dtype='<f4').reshape(len(pairs),2688)
    assert np.isfinite(x).all()
    lock=Path('build/51/inference.lock')
    lock.mkdir()
    try:
        bits=f.capture.data.department_inputs('forward',x[:,2112:])
    finally:
        lock.rmdir()
    data=b''.join(a[:2112].tobytes()+b.tobytes() for a,b in zip(x,bits,strict=True))
    z=np.frombuffer(sp.check_output([f.out/'reader'],input=f.anchors()+data),dtype='<f4').reshape(-1,577)[:,1:]
    # Center the pooled final FF inputs and the prior stack's normalized readout.
    joint=np.concatenate([x[:,:1536],z],axis=1).astype('<f8')
    if train:(out/'mean.bin').write_bytes(joint[:128].mean(axis=0).tobytes())
    joint-=np.frombuffer((out/'mean.bin').read_bytes(),dtype='<f8')
    gate,hidden,words=unit(joint[:,:1536]),unit(joint[:,1536:]),unit(np.stack([letters(s) for s,t in pairs]))
    features=b''.join(struct.pack('<i',t)+gate[i].tobytes()+hidden[i].tobytes()+words[i].tobytes()+bits[i].tobytes()
                      for i,(s,t) in enumerate(pairs))
    assert len(features)==len(pairs)*10564
    (out/(part+'.bin')).write_bytes(features)
    print(part,len(prompts),'features',f.sha(features),flush=True)
    if train:return
    # Exact Phase 54/55 features from the same neutral comparator prompts.
    old=runpy.run_path('semantics54/build.py')
    manifest=f.read('manifest.json')
    assert f.sha(old['encode_vocab']())==manifest['vocabulary'] and f.sha(f.anchors())==manifest['base']
    old['compile_native']()
    vocab=f.vocabulary()
    data,seq=[],[]
    for i,(s,t) in enumerate(pairs):
        if t!=2:continue
        seq.append(s)
        w=np.zeros(1024,dtype='<f4')
        for a,n in f.terms(s):
            if a in vocab:w[vocab[a]]+=n
        data.append(z[i].tobytes()+bits[i].tobytes()+w.tobytes())
    blob=b''.join(data)
    pred=sp.check_output([f.out/'train','predict'],input=f.weights('semantics54',manifest['model'])+blob)
    v=np.frombuffer(pred,dtype='<i4').reshape(36,4)
    assert v.min()>=1 and v.max()<=6
    (out/'votes.json').write_text(json.dumps(dict(zip(seq,v.tolist(),strict=True)),sort_keys=True,separators=(',',':'))+'\n')

if __name__=='__main__':extract(sys.argv[1])
