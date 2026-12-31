"""Build a standalone optimizer with no update endpoints."""
import json, subprocess as sp, sys, os
from pathlib import Path
sys.path.insert(0,'semantics54')
import features as f
from features import sha
import struct

def compile_native():
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)

from programs import learn,save
from encode import source,inputs,prior,src,out
from base64 import b64decode
sys.path.insert(0,'learn45')
from verify import check_file

def classify(mode,weights,data):
    result=sp.check_output([out/'train',mode,'predict'],input=weights+data)
    assert len(result)*18268==8*len(data)
    return list(struct.iter_unpack('<ii',result))

def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    concepts=check_file(src/'Concepts.lean','Concepts','Concepts')
    tape=learn(check_file)
    data=(out/'train.bin').read_bytes()
    batch=data+tape
    assert len(batch)==3511808
    compile_native()
    arms={}
    practice=source()[0]
    for name in ['initial','native','uniform','fixed','lexical','last']:
        model=sp.check_output([out/'train',name,'1' if name=='initial' else '2'],input=batch)
        assert len(model)==94392
        arms[name]=save(name+'.bin',model)
        ranks=classify(name,model,data)
        right=sum(practice[s]==r[0] for (s,_),r in zip(inputs('train'),ranks,strict=True))
        print(name,right,'of 192 practice readings',flush=True)
    m=(out/'native.bin').read_bytes()
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)==m
    frozen=(out/'fixed.bin').read_bytes()
    assert m[:24576]!=frozen[:24576] and any(m[24576:33792]) and not any(frozen[24576:33792])
    for g in [0,32,63]:
        for j,bad in [(0,-1),(3,0),(4,32)]:
            altered=bytearray(batch)
            struct.pack_into('<i',altered,len(data)+g*68+j*4,bad)
            assert sp.run([out/'train','full','2'],input=altered,capture_output=True).returncode==2
    return dict(model=arms['native'],arms=arms,base=prior['model'],features=sha(data),concepts=concepts,
                training=save('training.bin',batch),expressions=sha((src/'expressions.json').read_bytes()),
                center=sha((out/'center.bin').read_bytes()),trace=sha((out/'trace.json').read_bytes()),
                plan=sha((out/'plan.json').read_bytes()))

def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/58/training.bin"\n.size training,'+str((out/'training.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/58/digest.o'],check=True)
    wasm=Path('deploy/concept58/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','concept58/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
