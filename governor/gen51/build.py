"""Compile the same training program for native replay and the isolated SSGI Lab."""
from data import *
import shutil


def parameters():
    rows=[list(map(int,r.split(','))) for r in Path('sgm3/adapter.csv').read_text().splitlines()]
    a=np.array(rows[12:15],dtype='float64')/1e7
    fx=np.array(rows[15:],dtype='float64')/1e7
    assert a.shape==(3,577) and fx.shape==(3,5)
    return a.astype('<f4'),fx.astype('<f4')


def initial(x):
    a,fx=parameters()
    tags=x[:,586].astype('int64')
    f=np.stack([tags&16,tags&64,tags&32,tags&136,tags&7],axis=1)>0
    z=np.broadcast_to(a[:,576],(len(x),3)).copy()
    for i in range(576):
        z+=x[:,i,None]*a[None,:,i]
    for j in range(5):
        z+=f[:,j,None]*fx[None,:,j]
    z+=np.float32(.08)*x[:,576:579]
    assert np.array_equal(z.argmax(1),x[:,581])
    return z


def layer():
    q=base.read_bytes()
    assert sha(q)=='bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285'
    norm=np.frombuffer(q[-2304:],dtype='<f4')
    assert np.abs(norm).min()>.1
    # Dequantize the tied action-token rows with the decoder's own nibble order.
    a,_=parameters()
    for j,t in enumerate([1301,2205,5847]):
        part=q[t*360:(t+1)*360]
        b=np.frombuffer(part,dtype='u1').reshape(18,20)
        scale=b[:,:4].copy().view('<f4')
        vals=np.c_[b[:,4:]&15,b[:,4:]>>4].astype('<f4')-8
        a[j,:576]+=np.float32(.08)*(vals*scale).ravel()
    # Quantized hidden state = 256 * normalized input * original gain.
    return norm,(a[:,:576]/(256*norm)).astype('<f4')


def build():
    x=features('fit')
    target=np.array([r['goal'] for r in lessons()],dtype='<u4')
    norm,slope=layer()
    assert x.shape==(648,588) and int(target.max())==2
    scores=initial(x)
    h=np.clip(x[:,:576]*256,-32767,32767).astype('<i2')
    assert (out/'fit.vectors').read_bytes()==h.tobytes()
    rows=b''.join(a.tobytes()+b.tobytes()+c.tobytes()+d.tobytes()
                  for a,b,c,d in zip(h,votes('fit'),scores,target,strict=True))
    data=norm.tobytes()+slope.tobytes()+rows
    assert len(data)==576*4*4+1232*648
    (out/'training.bin').write_bytes(data)
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off','gen51/train.cpp','-o',out/'train'],check=True)
    ref=sp.check_output([out/'train'],input=data)
    (out/'native.bin').write_bytes(ref)
    assert len(ref)==8616
    print('Checkpoint',sha(ref),'training-only statistics')
    print(np.frombuffer(ref[8448:],dtype='<u4').reshape(-1,6))
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/51/training.bin"\n.size training,'+str(len(data))+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/51/digest.o'],check=True)
    wasm=Path('deploy/gen51/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','gen51/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
    def size(n):
        return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
    def field(b):
        return size(len(b))+b
    with wasm.open('ab') as dest:
        for name,path in [('candid:service',src/'train.did'),('license',Path('specialist/Apache-2.0.txt')),('notice',Path('specialist/NOTICE'))]:
            dest.write(b'\0'+field(field(('icp:public '+name).encode())+path.read_bytes()))
    manifest=dict(training=sha(data),votes=sha(votes('fit').tobytes()),features=sha(x.tobytes()),
        model=sha(ref),wasm=sha(wasm.read_bytes()),rows=len(target),reader=sha(Path('sgm3/adapter.csv').read_bytes()))
    print(manifest)
    save('manifest.json',manifest)


if __name__=='__main__':
    build()
