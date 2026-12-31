"""Build a standalone optimizer with no update endpoints."""
import json, subprocess as sp, sys, os
from pathlib import Path
sys.path.insert(0,'semantics54')
import features as f
from features import sha
src,out=Path('intent56'),Path('build/56')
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

from extract import rows
sys.path.insert(0,'learn45')
from verify import check_file,PINS
from base64 import b64decode
def classify(mode,weights,features):
    data=sp.check_output([out/'train','predict',mode],input=weights+features)
    assert len(data)*10564==4*len(features)
    return struct.unpack('<%di'%(len(data)//4),data)

def theorem(roundno,prior,target):
    # An executable interpretation of each grammar slot, with no label inference.
    body="""import Std
set_option autoImplicit false
def applies (k j : Nat) : Bool :=
  if k < 8 then decide (k = j)
  else if k < 10 then decide (k = 8 ∧ j = 0)
  else (k - 9).testBit j
def kind (k : Nat) := if k < 8 then 0 else if k < 10 then 1 else 2
abbrev firstDiff (a b j : Nat) : Prop :=
  a < 16 ∧ b < 16 ∧ kind a = kind b ∧ j < [8,1,3][kind a]! ∧
  applies a j ≠ applies b j ∧ ((List.range j).all fun i => applies a i == applies b i) = true
"""
    def mask(y):return 1<<y if y<8 else 9-y if y<10 else y-9
    admissions=[]
    for i,(a,b) in enumerate(zip(prior,target,strict=True)):
        j=next((j for j in range(8) if (mask(a)^mask(b))>>j&1),-1)
        assert (j==-1)==(a==b)
        name='round%d_row%d'%(roundno,i)
        if j!=-1:
            body+=f'theorem {name} : firstDiff {a} {b} {j} := by decide\n#print axioms {name}\n'
        admissions.append([a,j])
    name=f'Round{roundno}'
    path=out/(name+'.lean')
    path.write_text(body)
    checked=check_file(path,name)
    assert checked['declarations']==sum(j>=0 for _,j in admissions)
    save(path.name,path.read_bytes())
    return admissions,checked

def train():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    assert sha(Path('formal43/Exit.lean').read_bytes())==PINS['formal43/Exit.lean']
    ledger=check_file(Path('formal43/Exit.lean'),'Exit','Exit')
    settlement=check_file(src/'Settlement56.lean','Settlement56')
    compile_native()
    base,challenge=rows()[:2]
    target=[k for s,k in sorted(challenge.items())]
    labels=[k for s,k in sorted(base.items())]+target
    x=(out/'train.bin').read_bytes()
    assert len(x)==192*10564
    blob=bytearray(x+struct.pack('<192i',*labels)+bytes(1024))
    generations,hashes=[],{}
    def fit(mode,n,name):
        m=sp.check_output([out/'train',mode,str(n)],input=blob)
        assert len(m)==136192
        hashes[name]=save(name+'.bin',m)
        return m
    for n,name in enumerate(['initial','once','native']):
        m=fit('full',n,name)
        candidate=classify('full',m,x[128*10564:])
        record=dict(generation=n,prior=candidate,errors=sum(a!=b for a,b in zip(candidate,target,strict=True)))
        if n<2:
            lessons,audit=theorem(n+1,candidate,target)
            # Admit only after verifying the complete Lean file and its axiom report.
            record.update(proof=audit,first=[j for a,j in lessons])
            for r,(a,j) in enumerate(lessons):
                struct.pack_into('<ii',blob,len(blob)-1024+n*512+r*8,a,j)
        generations.append(record)
        print(name,record['errors'],'errors in the 64 correction examples',flush=True)
    if (src/'receipt.json').exists():
        assert b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'])==m
    for mode in ['flat','unpaired','frozen','noLessons','lexical']:fit(mode,2,mode)
    a,b=struct.unpack('<8448f',m[:33792]),struct.unpack('<8448f',(out/'frozen.bin').read_bytes()[:33792])
    assert any(u!=v for u,v in zip(a[:6144],b[:6144])) and any(a[6144:]) and not any(b[6144:])
    # Alter the candidate or the distinguishing cell independently, in either round.
    for delta in [-1024,-1020,-512,-508]:
        corrupt=bytearray(blob)
        corrupt[delta]^=1
        assert sp.run([out/'train','full','2'],input=corrupt,capture_output=True).returncode==2
    trace=dict(ledger=ledger,settlement=settlement,rows=sorted(challenge),target=target,rounds=generations)
    return dict(model=hashes['native'],arms=hashes,lexicon=sha((src/'lexicon.json').read_bytes()),
                trace=save('trace.json',trace),training=save('training.bin',bytes(blob)),
                mean=sha((out/'mean.bin').read_bytes()),base=sha(f.anchors()),features=sha(x))

def build():
    manifest=train()
    assert sp.check_output(['zig','version']).strip()==b'0.14.1'
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(out.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(out.resolve()/'local'))
    asm=out/'training.S'
    asm.write_text('.section .rodata.training,"",@\n.global training\n.type training,@object\n.balign 4\ntraining:\n.incbin "build/56/training.bin"\n.size training,'+str((out/'training.bin').stat().st_size)+'\n')
    sp.run(['zig','cc','-target','wasm32-freestanding','-c','-o',out/'data.o',asm],check=True)
    sp.run(['zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/56/digest.o'],check=True)
    wasm=Path('deploy/intent56/train.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','intent56/train.cpp',out/'data.o',out/'digest.o','-o',wasm],check=True)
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
