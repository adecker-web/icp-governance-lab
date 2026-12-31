"""Collect the previous reader features. Evaluation order is alphabetical per group."""
import sys,json,struct,base64,subprocess as sp
import numpy as np
from pathlib import Path
from hashlib import sha256
from phrases import previous,src,out,make
prior=json.loads(Path('repair60/manifest.json').read_bytes())
sha=lambda b:sha256(b).hexdigest()
def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():assert data==(src/name).read_bytes(),name
    (out/name).write_bytes(data)
    return sha(data)
def words(split):
    return {s:y for y,group in enumerate(make()[split]) for s in group}
def items(part):
    order=previous['instances']('train')+previous['instances']('fresh') if part=='train' else []
    current=words({'train':'practice','fresh':'held'}[part])
    return order+[(s,0 if y<4 else 1 if y<6 else 2) for s,y in sorted(current.items())]
def signatures(s):
    # Character features from the first three words, preserving their positions.
    a=np.zeros(256)
    for i,word in enumerate(s.split()[:3]):
        t='^'+word+'$'
        for j in range(len(t)-2):
            k=int.from_bytes(sha256(('onset'+str(i)+t[j:j+3]).encode()).digest()[:3],'little')
            a[k%256]+=(1 if k&256 else -1)/(1+i)
    return a
def quant(a,scale):
    a=a.astype('float64')
    return np.clip(np.rint(a*scale/max(np.sqrt(sum(a*a)),1e-9)),-127,127).astype('i1').tobytes()
def extract(part):
    if part=='fresh':assert (src/'receipt.json').exists()
    assert make()==json.loads((src/'language.json').read_bytes())
    seq=items(part)
    prefix=b''
    if part=='train':
        path=Path('build/60')
        first=(path/'train.bin').read_bytes()
        second=(path/'fresh.bin').read_bytes()
        check=json.loads(Path('repair60/predictions.json').read_bytes())['features']
        assert sha(first[:192*22408])==check['train'] and sha(second)==check['fresh']
        prefix=first+second
        assert len(prefix)==480*22408
    # Send new edit slots through the same command embedding route. Its old
    # predictions have no edit labels and are never used as reference answers.
    rest=seq[len(prefix)//22408:]
    run=previous['extract']
    env=run.__globals__
    env['out']=out
    env['instances']=lambda _:[(s,int(t==1)) for s,t in rest]
    env['save']=lambda n,d:save(n if n.startswith('raw-') else 'input-'+part+'-'+n,d)
    run('fresh')
    raw=prefix+(out/('input-'+part+'-fresh.bin')).read_bytes()
    assert len(raw)==len(seq)*22408
    w=base64.b64decode(json.loads(Path('repair60/receipt.json').read_bytes())['checkpoint'],validate=True)
    assert sha(w)==prior['model']
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'tap.cpp','-o',out/'tap61'],check=True)
    logits=sp.check_output([out/'tap61'],input=w+raw)
    scores=np.frombuffer(logits,'<f4').reshape(-1,6)
    older=json.loads(Path('repair60/predictions.json').read_bytes())['arms']['native']
    baseline={}
    records=[]
    for i,(s,t) in enumerate(seq):
        assert struct.unpack_from('<i',raw,i*22408)[0]==int(t==1)
        v=np.frombuffer(raw,'<f4',5601,4+i*22408)
        assert np.isfinite(v).all() and np.isfinite(scores[i]).all()
        if t<2:
            k=max(range(4,6) if t else range(4),key=lambda j:scores[i,j])
            if s in older:assert k==older[s]
            baseline[s]=k
        parts=[quant(v[:576],350),quant(v[1878:3030],450),quant(v[3553:],158),
               quant(signatures(s),140)]
        for values in [v[1872:1878],v[3030:3035],v[3547:3553],scores[i]]:
            parts.append(np.clip(np.rint(values.astype('float64')*32),-127,127).astype('i1').tobytes())
        record=struct.pack('<i',t)+b''.join(parts)+b'\0'
        assert len(record)==4060
        records.append(record)
    save(part+'-base.json',baseline)
    print(part,len(seq),save(part+'.bin',b''.join(records)),flush=True)
if __name__=='__main__':extract(sys.argv[1])
