"""Train on individual observations and audit the separation of both learned parts."""
from encode import src,out,save,sha,words,items,prior,previous
from lessons import lessons
from pathlib import Path
from base64 import b64decode
import json,struct,os,subprocess as sp
def predict(mode,model,blob,seq):
    assert len(blob)==len(seq)*4060
    data=sp.check_output([out/'train',mode,'predict'],input=model+blob)
    pred=struct.unpack('<%di'%len(seq),data)
    assert all([0,4,6][t]<=y<[4,6,10][t] for (_,t),y in zip(seq,pred,strict=True))
    return {s:y for (s,_),y in zip(seq,pred,strict=True)}
def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    sp.run(['node','repair60/verify.mjs'],check=True)
    data=(out/'train.bin').read_bytes()
    tapes,proof=lessons()
    batch=data+tapes
    assert len(batch)==2632960
    save('batch.bin',batch)
    sp.run(['g++','-std=c++20','-O3','-ffp-contract=off',src/'train.cpp','-o',out/'train'],check=True)
    def fit(mode,b):
        z=sp.run([out/'train',mode,'train'],input=b,capture_output=True,check=True)
        assert len(z.stdout)==162320
        return z.stdout
    ref={s:k for d in [*previous['sets'](),words('practice')] for s,k in d.items()}
    seq=items('train')
    expected=bytes(q['t'] for q in json.loads((out/'source.json').read_bytes())['transitions'])
    weights={};results={};models={}
    for name in ['native','noPrior','words']:
        model=fit(name,batch)
        assert model[-80:]==expected
        weights[name]=save(name+'.bin',model)
        models[name]=model
        p=predict(name,model,data,seq)
        results[name]=[sum(p[s]==y for s,y in ref.items() if lo<=y<hi) for lo,hi in [(0,4),(4,6),(6,10)]]
        print(name,'practice correct out of 384, 192 and 64',results[name],flush=True)
    m=models['native']
    # Intervene on one edit example and one non-anchor table entry separately.
    def change(i,j):
        b=bytearray(batch);start=len(data)+48*i
        b[start:start+48]=tapes[48*j:48*(j+1)]
        return fit('native',b)
    ids=[i for i,(s,t) in enumerate(seq) if t==2]
    i=ids[0];j=next(j for j in ids if ref[seq[i][0]]!=ref[seq[j][0]])
    edited=change(i,j)
    assert edited[:6*4056*4]==m[:6*4056*4] and edited[-80:]==m[-80:] and edited!=m
    altered=change(640,644)
    assert altered[:-80]==m[:-80] and altered[-80]!=m[-80] and altered[-79:]==m[-79:]
    for offset,k in [(0,-1),(4059-3,2**25),(len(data),0),(len(data)+4,20),(len(batch)-48,12)]:
        b=bytearray(batch)
        struct.pack_into('<i',b,offset,k)
        assert sp.run([out/'train','native','train'],input=b,capture_output=True).returncode==2
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)==m
    return dict(model=weights['native'],arms=weights,practice=results,base=prior['model'],audit=proof,
                training=sha(batch),language=sha((src/'language.json').read_bytes()),table=sha(expected),
                lessons=sha((out/'lessons.json').read_bytes()),policy=sha(Path('repair60/plan.json').read_bytes()))
def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/61/batch.bin"\n.size training,'+str((out/'batch.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/61/digest.o'],check=True)
    wasm=Path('deploy/compose61/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','compose61/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
