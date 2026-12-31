"""Separate the three encoders and phrase sets. Run from governor/."""
from pathlib import Path
import json, runpy, struct, re, sys, base64
import subprocess as sp
from hashlib import sha256
import numpy as np

src,out=Path('critic59'),Path('build/59')
out.mkdir(parents=True,exist_ok=True)
stack=runpy.run_path('concept58/encode.py')
prior=json.loads(Path('concept58/manifest.json').read_bytes())
sha=lambda b:sha256(b).hexdigest()
def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():assert data==(src/name).read_bytes(),name
    (out/name).write_bytes(data)
    return sha(data)

def corpus():
    past=stack['source']()
    earlier={s:y for d in past for s,y in d.items()}
    assert len(earlier)==288
    seen=set(earlier)|{s for d in stack['old']['rows']() for s in d}
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer',
                 'active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    data=json.loads((src/'language.json').read_bytes())
    assert list(data)==['extra','words','letters','held']
    result={'old':earlier}
    for part,groups in data.items():
        assert len(groups)==6 and all(len(g)==16 for g in groups)
        rows={s:y for y,g in enumerate(groups) for s in g}
        assert len(rows)==96 and seen.isdisjoint(rows)
        assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in rows)
        seen.update(rows)
        result[part]=rows
    if (src/'stress.json').exists():
        raw=(src/'stress.json').read_bytes()
        assert sha(raw)=='9ab0ec19250c472f4f2181c8f8b079cab35d5811203c68ade159081bdc2e5857'
        groups=json.loads(raw)
        assert len(groups)==6 and all(len(g)==16 for g in groups)
        rows={s:y for y,g in enumerate(groups) for s in g}
        assert len(rows)==96 and seen.isdisjoint(rows)
        assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in rows)
        result['stress']=rows
    return result

def instances(split):
    sets=corpus()
    return [(s,int(y>=4)) for name in (('old','extra') if split=='train' else (split,)) for s,y in sorted(sets[name].items())]

def lexical(s,kind):
    # Signed word-position features for the reader. The word critic instead
    # gets unigrams and pairs. The character critic cannot see word tokens.
    dim=512 if kind=='reader' else 1024
    v=np.zeros(dim,dtype='<f4')
    def add(k,w):
        h=int.from_bytes(sha256((kind+'|'+k).encode()).digest()[:4],'little')
        v[h%dim]+=(-w if kind!='letters' and h&dim else w)
    words=s.split()
    if kind=='reader':
        for i,w in enumerate(words):
            add(w,3 if i==0 else 1)
            if i<2:add(str(i)+' '+w,2 if i==0 else 1)
    elif kind=='words':
        for i,w in enumerate(words):
            add(w,2 if i==0 else 1)
            if i:add(words[i-1]+' '+w,1)
    else:
        assert kind=='letters'
        t='^'+s+'$'
        for n in range(3,6):
            for i in range(len(t)-n+1):add(t[i:i+n],2 if i<5 else 1)
    assert np.any(v)
    return stack['old']['unit'](v[None,:])[0].tobytes()

def training_critics(sets):
    return b''.join(struct.pack('<i',k)+lexical(s,part) for part in ('words','letters') for s,k in sorted(sets[part].items()))

def extract(split):
    assert split in ('train','held','stress')
    if split!='train':assert (src/'receipt.json').exists()
    sets=corpus()
    seq=instances(split)
    # Preserve the Phase 58 practice center. No centering or fitting on test data.
    center=base64.b64decode((src/'center.b64').read_text().strip(),validate=True)
    assert sha(center)==prior['center']
    prev=stack['out']
    (prev/'center.bin').write_bytes(center)
    name='transfer59_'+split
    run=stack['extract']
    run.__globals__['inputs']=lambda part:seq
    run(name)
    blob=(prev/(name+'.bin')).read_bytes()
    assert len(blob)==18268*len(seq)
    checkpoint=stack['f'].weights('concept58',prior['model'])
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'stack.cpp','-o',out/'stack'],check=True)
    raw=sp.check_output([out/'stack'],input=checkpoint+blob)
    assert len(raw)==12144*len(seq)
    records=[];baseline={}
    for i,(s,t) in enumerate(seq):
        head=blob[i*18268:i*18268+6148]
        assert struct.unpack_from('<i',head)[0]==t
        row=raw[i*12144:(i+1)*12144]
        baseline[s]=struct.unpack_from('<i',row)[0]
        assert (baseline[s]>=4)==bool(t)
        assert np.isfinite(np.frombuffer(row[4:],'<f4')).all()
        records.append(head+row[4:]+lexical(s,'reader'))
    batch=b''.join(records)
    assert len(batch)==20336*len(seq)
    if split=='train':
        old=json.loads(Path('concept58/ranks.json').read_bytes())['arms']['native']
        assert all(k==old[s][0] for s,k in baseline.items() if s in old)
        practice=sets['old']|sets['extra']
        batch+=b''.join(struct.pack('<i',practice[s]) for s,t in seq)+training_critics(sets)
        assert len(batch)==8597760
    else:
        save(('stress-' if split=='stress' else '')+'previous.json',baseline)
    print(split,len(seq),len(batch),save(split+'.bin',batch),flush=True)
if __name__=='__main__':extract(sys.argv[1])
