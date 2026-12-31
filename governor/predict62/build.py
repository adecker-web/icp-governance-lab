"""Train, perturb one observation, check row isolation and build the IC program."""
from encode import src,out,save,sha,prior,words,sequence
from pathlib import Path
from base64 import b64decode
import numpy as np
import json,struct,os,sys,subprocess as sp
sys.path.insert(0,'learn45')
from verify import check_file
def logits(model,inputs):
    b=sp.check_output([out/'train','score'],input=model+inputs)
    a=np.frombuffer(b,'<f4').reshape(-1,20)
    assert len(a)*5084==len(inputs) and np.isfinite(a).all()
    return a
def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    proof=check_file(src/'Challenge.lean','Challenge62')
    assert proof['declarations']==4
    sp.run(['node','compose61/receipt.mjs'],check=True)
    data=(out/'train.bin').read_bytes()
    seq=sequence('train')
    lessons=json.loads(sp.check_output(['node',src/'outcomes.mjs']))
    assert [(s,t) for s,t,_ in lessons]==seq
    truth={s:y for d in [*prior['previous']['sets'](),prior['words']('practice'),words('train')] for s,y in d.items()}
    assert len(truth)==len(seq)==768
    assert all([1,2,5,8,1,0,1,0,2,5][truth[s]]==a for s,t,a in lessons)
    batch=data+struct.pack('<768i',*(a for s,t,a in lessons))
    assert len(batch)==3907584
    save('batch.bin',batch)
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)
    def fit(b):
        m=sp.check_output([out/'train','train'],input=b)
        assert len(m)==101680
        return m
    m=fit(batch)
    save('native.bin',m)
    def modified(offset,value):
        v=bytearray(batch)
        struct.pack_into('<i',v,offset,value)
        return v
    for offset,k in [(0,-1),(4056,16777216),(len(data),99)]:
        assert sp.run([out/'train','train'],input=modified(offset,k),capture_output=True).returncode==2
    # Change a permission to a duty. Only their distinguishing questions
    # and the direct command reader may respond to this intervention.
    i=next(i for i,(s,t) in enumerate(seq) if truth[s]==0)
    n=fit(modified(len(data)+4*i,5))
    def row(x,j):return x[4*j:4*j+4]+x[80+j*5080:80+(j+1)*5080]
    changed=[j for j in range(20) if row(m,j)!=row(n,j)]
    assert [j for j in changed if j>=4]==[12,13] and 0 in changed
    raw=logits(m,data)
    check=[0,0,0]
    for (s,t),a in zip(seq,raw,strict=True):
        lo,hi=[(0,4),(4,6),(6,10)][t]
        check[t]+=int(lo+a[lo:hi].argmax()==truth[s])
    print('Training direct out of 448 / 224 / 96',check,'changed rows',changed,flush=True)
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)==m
    return dict(model=sha(m),base=json.loads(Path('compose61/manifest.json').read_bytes())['model'],
                practice=check,changed=changed,training=sha(batch),language=sha((src/'language.json').read_bytes()),
                audit=proof,policy=sha(Path('repair60/plan.json').read_bytes()))
def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/62/batch.bin"\n.size training,'+str((out/'batch.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/62/digest.o'],check=True)
    wasm=Path('deploy/predict62/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','predict62/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
    def size(n):
        return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
    def field(b):
        return size(len(b))+b
    with wasm.open('ab') as dest:
        for name,path in [('candid:service',src/'train.did'),('license',Path('specialist/Apache-2.0.txt')),('notice',Path('specialist/NOTICE'))]:
            dest.write(b'\0'+field(field(('icp:public '+name).encode())+path.read_bytes()))
    manifest['wasm']=sha(wasm.read_bytes())
    print('Manifest',save('manifest.json',manifest))

if __name__=='__main__':build()
