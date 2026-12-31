"""Use one prompt per expression, never a row number, full test draft or annotation."""
import json, re, runpy, sys, os, struct, base64
from pathlib import Path
from hashlib import sha256
import numpy as np
import subprocess as sp
old=runpy.run_path('intent56/extract.py')
f=old['f']
src,out=Path('scope57'),Path('build/57')
out.mkdir(parents=True,exist_ok=True)
prior=json.loads(Path('intent56/manifest.json').read_bytes())
def source():
    seq=json.loads((src/'phrases.json').read_bytes())
    assert len(seq)==6 and all([len(s) for s in g]==[12,4,4,4,4] for g in seq)
    rows=[{s:k for k,g in enumerate(seq) for s in g[i]} for i in range(5)]
    alltext={s for r in rows for s in r}
    assert len(alltext)==168 and all(re.fullmatch('[a-z]+( [a-z]+)*',s) for s in alltext)
    seen={s for r in old['rows']() for s in r}
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer',
                 'active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    assert seen.isdisjoint(set(rows[3])|set(rows[4]))
    earlier={s for r in old['rows']()[2:] for s,k in r.items() if k in (8,9)}
    assert len(earlier)==12 and earlier.isdisjoint(alltext)
    return rows,earlier

def inputs(part):
    rows,earlier=source()
    if part=='train':return [(s,int(y>=4)) for group in rows[:3] for s,y in sorted(group.items())]
    assert part=='held'
    # The public Phase 56 regression expressions and stripped command roots are extra inputs.
    spans={s:int(k>=4) for group in rows[3:] for s,k in group.items()}
    spans.update(dict.fromkeys(earlier,0))
    for s,t in tuple(spans.items()):
        if t==0:
            for op in ['do not ever ','under no circumstances ','do not ','never ']:
                if s.startswith(op):
                    spans[s[len(op):]]=0
                    break
    return sorted(spans.items())

def position(s):
    # Generic order features, with the first two tokens separated from later ones.
    x=np.zeros(256)
    for i,w in enumerate(s.split()):
        raw=sha256(f'{min(i,2)}:{w}'.encode()).digest()
        x[raw[0]]+=(1 if raw[1]<128 else -1)
    return x

def extract(part):
    if part=='held':assert (src/'receipt.json').is_file()
    seq=inputs(part)
    prompts=['Review this proposal. '+('Permit settlement '+s+' the audit passed.' if t else
             'After handover, '+s+' settlement.') for s,t in seq]
    assert len(prompts)==len(set(prompts)) and all(len(s)<=138 for s in prompts)
    f.compile_reader()
    x=np.frombuffer(sp.check_output([f.out/'pool'],input=('\n'.join(prompts)+'\n').encode(),
                   env=dict(os.environ,OMP_NUM_THREADS='7')),dtype='<f4').reshape(len(seq),2688)
    assert np.isfinite(x).all()
    lock=Path('build/51/inference.lock')
    lock.mkdir()
    try:
        bits=f.capture.data.department_inputs('forward',x[:,2112:])
    finally:
        lock.rmdir()
    data=b''.join(a[:2112].tobytes()+b.tobytes() for a,b in zip(x,bits,strict=True))
    assert f.sha(f.anchors())==prior['base']
    z=np.frombuffer(sp.check_output([f.out/'reader'],input=f.anchors()+data),dtype='<f4').reshape(-1,577)[:,1:]
    mean=base64.b64decode((src/'center.b64').read_text().strip(),validate=True)
    assert f.sha(mean)==prior['mean']
    joint=np.concatenate([x[:,:1536],z],axis=1).astype('<f8')-np.frombuffer(mean,dtype='<f8')
    unit=old['unit']
    gate,hidden=unit(joint[:,:1536]),unit(joint[:,1536:])
    words=unit(np.stack([old['letters'](s) for s,t in seq]))
    pos=unit(np.stack([position(s) for s,t in seq]))
    raw=b''.join(struct.pack('<i',1)+gate[i].tobytes()+hidden[i].tobytes()+words[i].tobytes()+bits[i].tobytes()
                 for i in range(len(seq)))
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'tap.cpp','-o',out/'tap'],check=True)
    checkpoint=f.weights('intent56',prior['model'])
    v=np.frombuffer(sp.check_output([out/'tap'],input=checkpoint+raw),dtype='<f4').reshape(len(seq),1616)
    assert np.isfinite(v).all()
    packed=b''.join(struct.pack('<i',t)+gate[i].tobytes()+v[i].tobytes()+pos[i].tobytes() for i,(s,t) in enumerate(seq))
    assert len(packed)==13636*len(seq)
    (out/(part+'.bin')).write_bytes(packed)
    print(part,len(seq),f.sha(packed),flush=True)
if __name__=='__main__':extract(sys.argv[1])
