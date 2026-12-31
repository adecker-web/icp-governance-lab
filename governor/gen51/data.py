"""Deterministic extraction from the unmodified public model inputs."""
from pathlib import Path
import hashlib, json, os, subprocess as sp, sys
import numpy as np
from base64 import b64decode
out = Path('build/51')
src = Path('gen51')
out.mkdir(exist_ok=True,parents=True)
base = Path('build/p5/q4.bin')
types = ['Proceed','Hold','Defer']


def sha(data):
    return hashlib.sha256(data).hexdigest()


def canonical(value):
    return (json.dumps(value,separators=(',',':'),sort_keys=True)+'\n').encode()


def save(name,data):
    if not isinstance(data,bytes):
        data=canonical(data)
    if (src/name).exists() and (src/name).read_bytes()!=data:
        raise ValueError('Release mismatch '+name)
    (out/name).write_bytes(data)
    return sha(data)


def compile_encoder(name,weights,original=False):
    flags=['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',
           '-Ibuild/'+('21' if original else '23')+'/model/specialist','-Ibuild/p5']
    if original:
        flags+=['-DORIGINAL']
    sp.run(flags+['gen51/encode.cpp',weights,'-o',out/name],check=True)


def extract(name,program,records):
    for r in records:
        for k,n in [('text',400),('context',188)]:
            assert r[k].isprintable() and 0<len(r[k].encode())<=n
    buf=''.join(r['text']+'\t'+r['context']+'\n' for r in records).encode()
    b=sp.check_output([out/program],input=buf,env=dict(os.environ,OMP_NUM_THREADS='7'))
    assert len(b)==len(records)*588*4
    (out/(name+'.f32')).write_bytes(b)
    return features(name)


def features(name):
    x=np.fromfile(out/(name+'.f32'),dtype='<f4').reshape(-1,588)
    assert np.isfinite(x).all() and (x[:,585]<224).all()
    return x


def department_inputs(name,hidden):
    # Identical packing to the Phase 41 workers. The final batch pads to 48.
    z=np.clip(hidden*256,-32767,32767).astype('<i2')
    raw=Path('swarm41/heads.b64').read_bytes().splitlines()
    heads=np.frombuffer(b''.join(b64decode(s,validate=True) for s in raw),dtype='<i2').reshape(512,193)
    h=z.astype('int64')
    bits=np.stack([h[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*int(w[192])>0
                   for k,w in enumerate(heads)],axis=1)
    (out/(name+'.vectors')).write_bytes(z.tobytes())
    (out/(name+'.local')).write_bytes(np.packbits(bits,axis=1,bitorder='little').tobytes())
    sp.run(['node','gen51/departments.mjs',name],check=True)
    return votes(name)


def votes(name):
    b=(out/(name+'.votes')).read_bytes()
    assert b==(out/(name+'.local')).read_bytes()
    return np.frombuffer(b,dtype='u1').reshape(-1,64)


def lessons():
    raw=Path('build/23/examples.tsv').read_bytes()
    assert sha(raw)=='e8a40dc5d8ea4c36d56b5ba9dcfb2b768f869682417d309f5999d5dfc2b6096a'
    cases=[]
    for row in raw.decode().splitlines():
        key,text,context=row.split('\t')
        cases.append(dict(text=text,context=context,goal=int(key.split()[2])))
    assert len(cases)==648
    return cases


if __name__=='__main__':
    assert sha(base.read_bytes())=='bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285'
    cases=lessons()
    compile_encoder('encode','build/42/model/build/p5/weights.o')
    x=extract('fit','encode',cases)
    department_inputs('fit',x[:,:576])
