"""Reuse the frozen tensor pipeline and append position-sensitive lexical features."""
from banks import src,out,prior,make
from pathlib import Path
from hashlib import sha256
import numpy as np
import json,sys,struct
sha=lambda b:sha256(b).hexdigest()
def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():assert data==(src/name).read_bytes(),name
    (out/name).write_bytes(data)
    return sha(data)
def words(part):
    return {s:k for k,g in enumerate(make()['practice' if part=='train' else 'held']) for s in g}
def sequence(part):
    return prior['items'](part)+[(s,0 if y<4 else 1 if y<6 else 2) for s,y in sorted(words(part).items())]
def prefix(s):
    # Discount embedded verbs. No vocabulary or task-specific exceptions.
    x=np.zeros(1024)
    def add(t,weight):
        k=int.from_bytes(sha256(('prefix62|'+t).encode()).digest()[:4],'little')
        x[k%1024]+=weight if k&1024 else -weight
    tokens=s.split()
    for i,t in enumerate(tokens):
        w=(1.25 if i==0 else .55 if len(tokens)>2 and i==len(tokens)-1 else 1)
        add(t,w)
        if i<2:add(str(i)+'|'+t,w*.8)
        if i:add(tokens[i-1]+' '+t,w*.48)
        for j in range(len(t)-3):add('~'+t[j:j+4],w*.32)
    return prior['quant'](x,165)
def extract(part):
    assert part in ('train','fresh')
    if part=='fresh':assert (src/'receipt.json').exists()
    assert make()==json.loads((src/'language.json').read_bytes())
    seq=sequence(part)
    n=len(seq)-128
    assert n==(640 if part=='train' else 128)
    stored=(Path('build/61')/(part+'.bin')).read_bytes()
    assert sha(stored)=={'train':'2965b57cf77f8aee9dd6a056a8dc0cfc0ab9a59ebdcbd6f7c282af0694f70cfd',
                        'fresh':'4258b4a8c11f6556a6f243099051e2ebf7d8ec3ad8aa3f5a4557688f56250d75'}[part]
    runner=prior['extract']
    path=out/('encode-'+part)
    path.mkdir(exist_ok=True)
    def write(name,data):
        if not isinstance(data,bytes):data=json.dumps(data).encode()
        (path/name).write_bytes(data)
        return sha(data)
    runner.__globals__.update(items=lambda _:seq[n:],out=path,save=write)
    runner('fresh')
    data=stored+(path/'fresh.bin').read_bytes()
    assert len(data)==len(seq)*4060
    records=[]
    for i,(s,t) in enumerate(seq):
        b=data[4060*i:4060*(i+1)]
        assert struct.unpack_from('<i',b)[0]==t and b[-1]==0
        records.append(b+prefix(s))
    print('Phase 62',part,len(records),save(part+'.bin',b''.join(records)),flush=True)
if __name__=='__main__':extract(sys.argv[1])
