"""Train, materialize and rerun two isolated Gen 2 final-scale updates.

Use full next-token logits, never proposal votes. The deployed Lab independently
recomputes these integer gradient steps. The archive replay uses the original
512 frozen department heads locally and compares the resulting final actions.
"""
from pathlib import Path
import sys, json, math, os, subprocess as sp
import numpy as np
from base64 import b64decode, b64encode
sys.path.insert(0, str(Path('gen51').resolve()))
from infer import install
from data import canonical, sha, compile_encoder, extract
from build import initial

dest=Path('build/88')
src=Path('select88')
read=lambda p:json.loads(p.read_bytes())
names=['frozen','free','bounded']

def write(name,obj):
    data=canonical(obj)
    if (src/name).exists():
        assert (src/name).read_bytes()==data,name
    (dest/name).write_bytes(data)
    print(name,sha(data),flush=True)

def run(program,lines):
    buf=('\n'.join(lines)+'\n').encode()
    raw=sp.check_output([program],input=buf,env=dict(os.environ,OMP_NUM_THREADS='6'))
    x=np.frombuffer(raw,dtype='<f4').reshape(len(lines),578)
    assert np.isfinite(x).all()
    return x

def probability(x):
    return [round(10000/(1+math.exp(float(no)-float(yes)))) for yes,no in x[:,:2]]

def encoder(name,obj):
    program=dest/('encode-'+name)
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',
            '-Ibuild/23/model/specialist','-Ibuild/p5','select88/encode.cpp',obj,'-o',program],check=True)
    return program

def tune():
    install()
    panel=read(dest/'panel.json')
    docs={r['id']:r['text'] for r in read(Path('forecast87/notes.json'))['list']}
    train=panel['train']
    records=train+panel['fresh']+panel['replay']
    lines=[docs[r['id']] for r in records]
    root=Path('build/51/gen2.bin').read_bytes()
    assert sha(root)=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    norm=np.frombuffer(root[-2304:],dtype='<f4')
    x=run(encoder(names[0],Path('build/51/tuned.o')),lines)
    # No gradient uses any test row. Labels come exclusively from the training registry join.
    n=len(train)
    assert n==38
    p=probability(x)
    grad=np.clip(np.rint(x[:n,2:]*2048),-127,127).astype('int64')
    err=10000*np.array([r['y'] for r in train])-p[:n]
    # Unit learning rate, denominator 38*10000*2048, store changes in units of 2^-16.
    total=err@grad
    delta=np.sign(total)*((abs(total)*32)//(n*10000))
    # Trust region with an L2 proximal penalty and per-coordinate clipping.
    bounded=np.clip(np.sign(delta)*(abs(delta)//8),-128,128)
    write('basis.json',dict(root=sha(root),residual=err.tolist(),
          basis=b64encode((grad+128).astype('u1').tobytes()).decode()))
    weights=[]
    predictions=[p]
    for name,step in zip(names[1:],[delta,bounded]):
        new=(norm+step.astype('<f4')/65536).astype('<f4')
        assert np.any(norm!=new) and np.isfinite(new).all()
        checkpoint=root[:-2304]+new.tobytes()
        path=dest/(name+'.bin')
        path.write_bytes(checkpoint)
        asm=Path('specialist/weights.S').read_text().replace('build/p5/q4.bin',str(path))
        (dest/(name+'.S')).write_text(asm)
        obj=dest/(name+'.o')
        sp.run(['g++','-c',dest/(name+'.S'),'-o',obj],check=True)
        z=run(encoder(name,obj),lines)
        q=probability(z)
        assert p!=q
        weights.append(dict(name=name,checkpoint=sha(checkpoint),scale=b64encode(new.tobytes()).decode(),
                            delta=step.tolist(),changed=int((norm!=new).sum())))
        predictions.append(q)
        compile_encoder('v88-'+name,obj)
        print(name,'updated scales',weights[-1]['changed'],'max step',max(abs(step))/65536,flush=True)
    write('decoder.json',dict(weights=weights,probabilities=[[r['id'],*a] for r,a in zip(records,zip(*predictions))]))

def actions(x,readout):
    raw=Path('swarm41/heads.b64').read_bytes().splitlines()
    heads=np.frombuffer(b''.join(b64decode(s,validate=True) for s in raw),dtype='<i2').reshape(512,193)
    h=np.clip(x[:,:576]*256,-32767,32767).astype('<i2').astype('int64')
    bits=np.stack([h[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*int(w[192])>0
                   for k,w in enumerate(heads)],axis=1)
    scores=initial(x)
    correction=np.zeros_like(scores)
    for j in range(512):
        correction+=np.where(bits[:,j,None],.0625,-.0625).astype('<f4')*readout[None,:,j]
    return np.argmax(scores+correction,axis=1).tolist(),np.packbits(bits,axis=1,bitorder='little')

def retention():
    rows=read(Path('build/51/packets.json'))
    truth=read(Path('gen51/outputs.json'))
    assert len(rows)==len(truth)==190
    artifact=b64decode(read(Path('gen51/receipt.json'))['checkpoint'],validate=True)
    assert sha(artifact)==read(Path('gen51/manifest.json'))['model']
    readout=np.frombuffer(artifact[2304:8448],dtype='<f4').reshape(3,512)
    results={}
    for name in names:
        x=extract('v88-'+name,'tuned' if name=='frozen' else 'v88-'+name,rows)
        decisions,bits=actions(x,readout)
        if name=='frozen':
            assert [r['output'][2] for r in truth]==decisions
            assert b''.join(b64decode(r['bits']) for r in truth)==bits.tobytes()
        drift=[i for i,(r,y) in enumerate(zip(truth,decisions)) if r['output'][2]!=y]
        results[name]=dict(actions=decisions,changed=drift,features=sha(x.tobytes()),heads=sha(bits.tobytes()))
        print(name,'changed actions',len(drift),flush=True)
    write('retention.json',results)

if __name__=='__main__':
    {'tune':tune,'retention':retention}[sys.argv[1]]()
