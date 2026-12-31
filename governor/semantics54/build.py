"""Build a standalone optimizer with no update endpoints."""
from features import *
import struct

def compile_native():
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)

def train():
    data=(out/'training.bin').read_bytes()
    assert len(data)==144*(6464+3)
    compile_native()
    native=sp.check_output([out/'train'],input=data)
    assert len(native)==105808 and np.isfinite(np.frombuffer(native[:-32],dtype='<f4')).all()
    stats=list(struct.unpack('<8I',native[-32:]))
    print('Training signatures and active weights',stats,flush=True)
    return dict(model=save('native.bin',native),training=sha(data),stats=stats,
                vocabulary=sha(encode_vocab()),phrases=sha((src/'training.json').read_bytes()),
                base=sha(anchors()))

def encode_vocab():
    return json.dumps(vocabulary(),sort_keys=True,separators=(',',':')).encode()

def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/54/training.bin"\n.size training,'+str((out/'training.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/54/digest.o'],check=True)
    wasm=Path('deploy/semantics54/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','semantics54/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
