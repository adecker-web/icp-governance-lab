"""Build a standalone optimizer with no update endpoints."""
import json, subprocess as sp, sys, os
from pathlib import Path
sys.path.insert(0,'semantics54')
import features as f
from features import sha
src,out=Path('active55'),Path('build/55')
out.mkdir(exist_ok=True,parents=True)

def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():
        assert data==(src/name).read_bytes()
    (out/name).write_bytes(data)
    return sha(data)

import struct

def compile_native():
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)

def train():
    data=(out/'training.bin').read_bytes()
    assert len(data)==22656
    compile_native()
    native=sp.check_output([out/'train'],input=data)
    assert len(native)==2016 and native==(out/'expected.bin').read_bytes()
    # The lab must reject a truncated trace and a substituted acquisition.
    for i in [4,0]:
        altered=bytearray(data)
        struct.pack_into('<I',altered,21888+i,1 if i else 72)
        assert sp.run([out/'train'],input=altered,capture_output=True).returncode==2
    return dict(model=save('native.bin',native),training=sha(data),
                observations=sha((out/'training.json').read_bytes()),
                inputs=sha((src/'pool-votes.json').read_bytes()),
                base=sha(f.weights('semantics54',f.read('manifest.json')['model'])))

def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/55/training.bin"\n.size training,'+str((out/'training.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/55/digest.o'],check=True)
    wasm=Path('deploy/active55/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','active55/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
