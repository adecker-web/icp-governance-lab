"""Build a standalone optimizer with no update endpoints."""
import json, subprocess as sp, sys, os
from pathlib import Path
sys.path.insert(0,'semantics54')
import features as f
from features import sha
src,out=Path('scope57'),Path('build/57')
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

from encode import source,inputs,prior
sys.path.insert(0,'learn45')
from verify import check_file
from base64 import b64decode

def classify(mode,m,data):
    ranks=sp.check_output([out/'train',mode,'predict'],input=m+data)
    assert len(ranks)*13636==24*len(data)
    return [[k for k in row if k!=-1] for row in struct.iter_unpack('<6i',ranks)]

def question(rank,goal):
    # Probe only where the two favored formal candidates give opposite answers.
    sig=[1,2,5,8,2,1]
    remaining=rank[:]
    answers=[]
    while len(remaining)>1:
        a,b=remaining[:2]
        j=next(i for i in range(4) if (sig[a]^sig[b])>>i&1)
        bit=sig[goal]>>j&1
        answers.append(2*j+bit)
        remaining=[k for k in remaining if sig[k]>>j&1==bit]
    assert remaining==[goal] and len(answers)<=3
    return answers

def verify_round(n,rows,ranks):
    body='import Scope\nopen Scope57\n'
    logs=[]
    for i,((s,y),rank) in enumerate(zip(rows,ranks,strict=True)):
        answers=question(rank,y)
        th=f'phase57_r{n}_q{i}'
        body+=f'theorem {th} : checked {rank} {answers} {y} := by decide\n#print axioms {th}\n'
        logs.append(dict(s=s,y=y,rank=rank,answers=answers))
    name=f'Round{n}'
    p=out/(name+'.lean')
    p.write_text(body)
    audit=check_file(p,name)
    assert audit['declarations']==24
    save(p.name,p.read_bytes())
    return dict(proof=audit,items=logs)

def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    semantics=check_file(src/'Scope.lean','Scope','Scope')
    compile_native()
    data=(out/'train.bin').read_bytes()
    assert len(data)==120*13636
    groups=source()[0]
    base=[k for s,k in sorted(groups[0].items())]
    # The two rounds receive no labels, only the recorded binary observations.
    batch=bytearray(data+struct.pack('<72i',*base)+bytes(960))
    hashes={}
    def fit(mode,n,name):
        m=sp.check_output([out/'train',mode,str(n)],input=batch)
        assert len(m)==78720
        hashes[name]=save(name+'.bin',m)
        return m
    trace=dict(semantics=semantics,rounds=[])
    for r,name in enumerate(['initial','once','native']):
        m=fit('full',r,name)
        ranks=classify('full',m,data[72*13636:])
        errors=[sum(a[0]!=y for a,(s,y) in zip(ranks[24*i:24*i+24],sorted(groups[i+1].items()),strict=True)) for i in [0,1]]
        print(name,'correction errors in each batch of 24',errors,flush=True)
        trace[name]=errors
        if r==2:break
        # No feedback from the other batch. The fitted canister independently reranks.
        trace['rounds'].append(verify_round(r+1,sorted(groups[r+1].items()),ranks[24*r:24*r+24]))
        for i,t in enumerate(trace['rounds'][-1]['items']):
            a=t['answers']
            struct.pack_into('<5i',batch,len(batch)-960+480*r+i*20,t['rank'][0],len(a),*(a+[-1]*(3-len(a))))
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'])==m
    for mode in ['extra','lexical','fixed']:fit(mode,2,mode)
    frozen=(out/'fixed.bin').read_bytes()
    assert frozen[:24576]!=m[:24576] and not any(frozen[24576:33792]) and any(m[24576:33792])
    for r in range(2):
        for j,bad in enumerate([-1,0,8]):
            broken=bytearray(batch)
            struct.pack_into('<i',broken,len(batch)-960+480*r+4*j,bad)
            assert sp.run([out/'train','full','2'],input=broken,capture_output=True).returncode==2
    return dict(model=hashes['native'],arms=hashes,base=prior['model'],features=sha(data),
                training=save('training.bin',bytes(batch)),phrases=sha((src/'phrases.json').read_bytes()),
                trace=save('trace.json',trace))

def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/57/training.bin"\n.size training,'+str((out/'training.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/57/digest.o'],check=True)
    wasm=Path('deploy/scope57/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','scope57/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
