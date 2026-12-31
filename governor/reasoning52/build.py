"""Deterministic native and freestanding builds. Training never reads the unseen bank."""
from cards import *
from capture import flags
import subprocess as sp, numpy as np,os,sys

def compile_native():
    sp.run(flags+[src/'train.cpp','-o',out/'train'],check=True)

def build():
    rows=generate()
    cards=inputs(rows,False)
    assert (out/'fit.json').read_bytes()==canonical(rows)
    assert (out/'fit.bin').read_bytes()==cards
    sp.run(['node',src/'oracle.mjs'],check=True)
    bank=(out/'fit.features').read_bytes()
    assert len(bank)==64*(2112*4+64)
    groups=np.full((2500,4),-1,dtype='<i4')
    for i,r in enumerate(rows):
        groups[r['group'],r['variant']]=i
    assert sorted(groups.flatten().tolist())==list(range(10000))
    body=Path('build/51/gen2.bin').read_bytes()
    assert sha(body)=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    data=body[-2304:]+bank+cards+groups.tobytes()
    (out/'training.bin').write_bytes(data)
    compile_native()
    ref=sp.check_output([out/'train'],input=data)
    (out/'native.bin').write_bytes(ref)
    assert len(ref)==142408
    values=np.frombuffer(ref[:-40],'<f4')
    assert np.isfinite(values).all()
    stats=np.frombuffer(ref[-40:],'<u4').tolist()
    print('Training only. Literal, teacher, distilled, RL, draws, correct, unsafe, A, B, prefix hits',stats,flush=True)
    assert stats[4]==320000 and min(stats[7:9])>0
    if '--native' in sys.argv:return
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/52/training.bin"\n.size training,'+str(len(data))+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/52/digest.o'],check=True)
    wasm=Path('deploy/reasoning52/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','reasoning52/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
    def size(n):
        return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
    def field(b):
        return size(len(b))+b
    with wasm.open('ab') as dest:
        for name,path in [('candid:service',src/'train.did'),('license',Path('specialist/Apache-2.0.txt')),('notice',Path('specialist/NOTICE'))]:
            dest.write(b'\0'+field(field(('icp:public '+name).encode())+path.read_bytes()))
    manifest=dict(wasm=sha(wasm.read_bytes()),training=sha(data),cards=sha(canonical(rows)),
                  model=sha(ref),decoder=sha(body),prefix=sha(bank),stats=stats)
    print('Manifest',save('manifest.json',manifest))

if __name__=='__main__':
    build()
