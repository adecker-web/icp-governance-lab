"""Build practice and evaluation inputs without placing reference classes in the vectors."""
from pathlib import Path
from hashlib import sha256
from fractions import Fraction
import json, re, runpy, struct, subprocess as sp, sys
import numpy as np
prev=runpy.run_path('critic59/encode.py')
prior=json.loads(Path('critic59/manifest.json').read_bytes())
src,out=Path('repair60'),Path('build/60')
out.mkdir(exist_ok=True,parents=True)
sha=lambda b:sha256(b).hexdigest()
def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():assert data==(src/name).read_bytes(),name
    (out/name).write_bytes(data)
    return sha(data)
def sets():
    old=prev['corpus']()
    result=[old['held'],old['stress']]
    seen={s for group in [*old.values(),*prev['stack']['old']['rows']()] for s in group}
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer',
                 'active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    data=json.loads((src/'language.json').read_bytes())
    assert list(data)==['practice','contrast','distant']
    for name,groups in data.items():
        assert len(groups)==6 and all(len(g)==16 for g in groups)
        group={s:y for y,g in enumerate(groups) for s in g}
        assert len(group)==96 and seen.isdisjoint(group),(name,seen.intersection(group))
        assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in group)
        seen.update(group);result.append(group)
    return result

def instances(part):
    indices={'train':[0,1,2],'fresh':[3,4]}[part]
    vocab=sets()
    return [(s,int(y>=4)) for i in indices for s,y in sorted(vocab[i].items())]

def spans(text):
    x=np.zeros(2048,dtype='<f4')
    words=text.split()
    def add(key,weight):
        v=int.from_bytes(sha256(('span60|'+key).encode()).digest()[:4],'little')
        x[v%2048]+=weight if v&2048 else -weight
    for i,s in enumerate(words):
        add(s,1.4 if i==0 else 1)
        if i:
            add(words[i-1]+' '+s,1.45)
        if i>=2:
            add(words[i-2]+' * '+s,.45)
            add(' '.join(words[i-2:i+1]),.6)
    return prev['stack']['old']['unit'](x[None,:])[0].tobytes()
def graph(seq):
    words=[set(s.split()) for s,_ in seq]
    for i,(s,slot) in enumerate(seq):
        ids=[j for j,(_,t) in enumerate(seq) if t==slot and i!=j]
        ids.sort(key=lambda j:(-Fraction(len(words[i]&words[j]),len(words[i]|words[j])),seq[j][0]))
        yield ids[:12]
def extract(part):
    if part=='fresh':assert (src/'receipt.json').exists()
    seq=instances(part)
    # Reuse the complete previous extractor, keeping all centering parameters frozen.
    # Redirect its scratch products to this study. No prior data files are rewritten.
    run=prev['extract']
    env=run.__globals__
    env['instances']=lambda _:seq
    env['out']=out
    env['save']=lambda n,b:save('raw-'+part+'-'+n,b)
    run('held')
    raw=(out/('raw-'+part+'-held.bin')).read_bytes()
    assert len(raw)==len(seq)*20336
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'tap.cpp','-o',out/'tap'],check=True)
    w=prev['stack']['f'].weights('critic59',prior['model'])
    data=sp.check_output([out/'tap'],input=w+raw)
    assert len(data)==len(seq)*3553*4
    vectors=np.frombuffer(data,dtype='<f4').reshape(-1,3553)
    assert np.isfinite(vectors).all()
    p59=[]
    if part=='train':
        p59=[json.loads(Path('critic59/'+p+'predictions.json').read_bytes())['arms']['native'] for p in ['','stress-']]
    records=[];baseline={}
    for i,((s,t),v) in enumerate(zip(seq,vectors,strict=True)):
        assert struct.unpack_from('<i',raw,i*20336)[0]==t
        k=max(range(4,6) if t else range(4),key=lambda j:v[3547+j])
        if part=='train' and i<192:assert k==p59[i//96][s]
        baseline[s]=k
        records.append(struct.pack('<i',t)+v.tobytes()+spans(s))
    packed=b''.join(records)
    assert len(packed)==22408*len(seq)
    save(part+'-base.json',baseline)
    print(part,len(seq),save(part+'.bin',packed),flush=True)
if __name__=='__main__':extract(sys.argv[1])
