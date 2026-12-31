"""One neutral prompt per span. The encoder sees only the text and grammar slot."""
import base64, json, os, re, runpy, struct, subprocess as sp
from pathlib import Path
from hashlib import sha256
import numpy as np

stack=runpy.run_path('scope57/encode.py')
old,f=stack['old'],stack['f']
src,out=Path('concept58'),Path('build/58')
out.mkdir(exist_ok=True,parents=True)
prior=json.loads(Path('scope57/manifest.json').read_bytes())
def source():
    g=json.loads((src/'expressions.json').read_bytes())
    assert len(g)==6 and all(list(map(len,row))==[12,8] for row in g)
    groups,verbs=stack['source']()
    seen={s for group in groups+old['rows']() for s in group}
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer',
                 'active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    texts=[s for row in g for group in row for s in group]
    assert len(set(texts))==120 and seen.isdisjoint(texts)
    assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) for s in texts)
    practice={s:k for group in groups[:3] for s,k in group.items()}
    practice.update({s:k for k,row in enumerate(g) for s in row[0]})
    test={s:k for k,row in enumerate(g) for s in row[1]}
    regression={s:k for group in groups[3:] for s,k in group.items()}
    assert all(list(practice.values()).count(k)==32 for k in range(6))
    assert len(test)==48 and len(regression)==48
    return practice,test,regression

def inputs(part):
    training,test,previous=source()
    if part=='train':
        return sorted((s,int(k>=4)) for s,k in training.items())
    assert part=='held'
    spans={s:int(k>=4) for s,k in (test|previous).items()}
    for s,t in tuple(spans.items()):
        if not t:
            for prefix in ['do not ever ','under no circumstances ','do not ','never ']:
                if s.startswith(prefix):
                    spans[s[len(prefix):]]=0
                    break
    return sorted(spans.items())

def compile_pool():
    # Instrument read-only copies of the existing model. Keep the same decoder
    # arithmetic and pooling schedule at layers 12, 24 and the final projection.
    f.compile_reader()
    h=Path('build/52/transformer.hpp').read_text()
    body=Path('discovery53/pool.cpp').read_text()
    def edit(s,a,b):
        assert s.count(a)==1
        return s.replace(a,b)
    h=edit(h,'struct Transformer {','struct Transformer {float mid[2][D];')
    h=edit(h,'for(int j=0;j<D;j++)x[j]+=y[j];\n        }',
        '''for(int j=0;j<D;j++)x[j]+=y[j];
            if(l==11||l==23)for(int d=0;d<D;d++)mid[l==11?0:1][d]=x[d];
        }''')
    body=edit(body,'residual[D],hidden[D];','residual[D],hidden[D],mid[2][D];')
    body=edit(body,'r.hidden[d]+=m->hidden[d]*scale;',
        'r.hidden[d]+=m->hidden[d]*scale;for(int k=0;k<2;k++)r.mid[k][d]+=m->mid[k][d]*scale;')
    (out/'transformer.hpp').write_text(h)
    (out/'codec.hpp').write_bytes(Path('build/52/codec.hpp').read_bytes())
    (out/'pool.cpp').write_text(body)
    sp.run(f.capture.flags+['-Ibuild/58','-Ibuild/52','-Ibuild/p5',out/'pool.cpp',
           'build/51/tuned.o','-o',out/'pool'],check=True)

def extract(part):
    if part=='held':assert (src/'receipt.json').exists()
    seq=inputs(part)
    prompts=['Review this proposal. '+('Permit settlement '+s+' the audit passed.' if t else
             'After handover, '+s+' settlement.') for s,t in seq]
    assert len(prompts)==len(set(prompts)) and all(len(s)<=138 for s in prompts)
    compile_pool()
    x=np.frombuffer(sp.check_output([out/'pool'],input=('\n'.join(prompts)+'\n').encode(),
                   env=dict(os.environ,OMP_NUM_THREADS='7')),dtype='<f4').reshape(len(seq),3840)
    assert np.isfinite(x).all()
    lock=Path('build/51/inference.lock')
    lock.mkdir()
    try:
        bits=f.capture.data.department_inputs('forward',x[:,2112:2688].copy())
    finally:
        lock.rmdir()
    data=b''.join(a[:2112].tobytes()+b.tobytes() for a,b in zip(x,bits,strict=True))
    assert f.sha(f.anchors())==stack['prior']['base']
    z=np.frombuffer(sp.check_output([f.out/'reader'],input=f.anchors()+data),dtype='<f4').reshape(-1,577)[:,1:]
    center=base64.b64decode(Path('scope57/center.b64').read_text().strip(),validate=True)
    assert f.sha(center)==stack['prior']['mean']
    joint=np.concatenate([x[:,:1536],z],axis=1).astype('<f8')-np.frombuffer(center,dtype='<f8')
    unit=old['unit']
    gate,hidden=unit(joint[:,:1536]),unit(joint[:,1536:])
    words=unit(np.stack([old['letters'](s) for s,t in seq]))
    pos=unit(np.stack([stack['position'](s) for s,t in seq]))
    raw=b''.join(struct.pack('<i',1)+gate[i].tobytes()+hidden[i].tobytes()+words[i].tobytes()+bits[i].tobytes()
                 for i in range(len(seq)))
    def tap(folder,expected,data,width):
        sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',folder+'/tap.cpp','-o',out/'tap'],check=True)
        model=f.weights(expected[0],expected[1])
        return np.frombuffer(sp.check_output([out/'tap'],input=model+data),dtype='<f4').reshape(len(seq),width)
    v=tap('scope57',('intent56',prior['base']),raw,1616)
    packed=b''.join(struct.pack('<i',t)+gate[i].tobytes()+v[i].tobytes()+pos[i].tobytes() for i,(s,t) in enumerate(seq))
    readout=tap('concept58',('scope57',prior['model']),packed,1878)
    assert np.isfinite(readout).all()
    layers=unit(x[:,2688:3264]).astype('<f8'),unit(x[:,3264:3840]).astype('<f8')
    mid=np.concatenate(layers,axis=1)
    if part=='train':(out/'center.bin').write_bytes(mid.mean(axis=0).tobytes())
    mid-=np.frombuffer((out/'center.bin').read_bytes(),dtype='<f8')
    views=np.concatenate([readout,unit(mid[:,:576]),unit(mid[:,576:])],axis=1)
    encoded=b''.join(struct.pack('<i',t)+gate[i].tobytes()+views[i].tobytes() for i,(s,t) in enumerate(seq))
    assert len(encoded)==18268*len(seq)
    (out/(part+'.bin')).write_bytes(encoded)
    print(part,len(seq),f.sha(encoded),flush=True)

if __name__=='__main__':
    import sys
    extract(sys.argv[1])
