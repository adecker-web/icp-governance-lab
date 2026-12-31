"""Install-time training and checks of data isolation."""
from pathlib import Path
import json, subprocess as sp, sys, os, struct
from base64 import b64decode
from encode import out, src, save, sha, corpus, prior, instances, lexical
sys.path.insert(0,'learn45')
from verify import check_file

start=29730*4
length=6*1024*4

def classify(mode,model,blob,seq):
    assert len(blob)==len(seq)*20336
    data=b''.join(blob[i*20336:(i+1)*20336]+lexical(s,'words')+lexical(s,'letters') for i,(s,_) in enumerate(seq))
    result=sp.check_output([out/'train',mode,'predict'],input=model+data)
    assert len(result)==12*len(seq)
    ranks=list(struct.iter_unpack('<iii',result))
    assert all(all(0<=k<6 and int(k>=4)==slot for k in row) for row,(_,slot) in zip(ranks,seq,strict=True))
    return ranks

def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    audit=check_file(src/'Grant.lean','Grant59')
    assert audit['declarations']==7
    sp.run(['node',src/'solver.mjs'],check=True)
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)
    sets=corpus()
    seq=instances('train')
    labels=sets['old']|sets['extra']
    batch=(out/'train.bin').read_bytes()
    assert len(batch)==8597760
    def fit(mode,data):
        model=sp.check_output([out/'train',mode,'train'],input=data)
        assert len(model)==start+2*length==168072
        return model
    params={};arms={};practice={}
    for name in ['native','fixed','old','noscores']:
        model=fit(name,batch)
        params[name]=model
        arms[name]=save(name+'.bin',model)
        preds=classify(name,model,batch[:len(seq)*20336],seq)
        practice[name]=sum(k[0]==labels[w] for k,(w,t) in zip(preds,seq,strict=True))
        print(name,practice[name],'of 384 reader practice items',flush=True)
    m=params['native']
    assert all(x[start:]==m[start:] for x in params.values())
    assert any(m[24576:33792]) and not any(params['fixed'][24576:33792])
    # Replace labels in exactly one training set. Verify that the other two
    # fitted blocks are bit-identical and the targeted block changes.
    labels_start=384*20336
    words_start=labels_start+384*4
    starts=[labels_start,words_start,words_start+96*4100]
    cuts=[0,start,start+length,len(m)]
    for k,base in enumerate(starts):
        data=bytearray(batch)
        for i in range([384,96,96][k]):
            offset=base+i*(4 if k==0 else 4100)
            y=struct.unpack_from('<i',data,offset)[0]
            struct.pack_into('<i',data,offset,y^1)
        altered=fit('native',data)
        for i in range(3):
            seg=slice(cuts[i],cuts[i+1])
            assert (m[seg]!=altered[seg])==(i==k)
        struct.pack_into('<i',data,base,-1)
        assert sp.run([out/'train','native','train'],input=data,capture_output=True).returncode==2
    print('All three label interventions changed only their own model',flush=True)
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)==m
    return dict(model=arms['native'],arms=arms,practice=practice,base=prior['model'],audit=audit,
                blocks=[sha(m[a:b]) for a,b in zip(cuts,cuts[1:])],training=sha(batch),
                language=sha((src/'language.json').read_bytes()),plan=sha((src/'plan.json').read_bytes()))
def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/59/train.bin"\n.size training,'+str((out/'train.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/59/digest.o'],check=True)
    wasm=Path('deploy/critic59/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','critic59/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
