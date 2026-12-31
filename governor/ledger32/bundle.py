"""Pack the fixed decoder, the two trained heads and ledger inputs. No scoring key."""
from fit import read, data, restore
restore()
from pathlib import Path as P
import os,subprocess as sp,shutil,json,hashlib,sys
m=P('build/23/model')
s=m/'specialist'
p=m/'build/p5'
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
files=['ledger32/'+f for f in ['blocks.json','ledger-proof.json','train.json','weights.csv','claims.json','infer.hpp','rules.hpp']]
hashes={f:sha(f) for f in files}
pins=hashlib.sha256(bytes.fromhex(''.join(hashes.values()))).hexdigest()
tip=read('ledger-proof')['tip']
rows=read('claims')
blocks=read('blocks')
assert len(rows)==42 and len(blocks)==1366
index={b[0]:b for b in blocks}
assert list(index)==list(range(41215000,41216366))
def seq(xs):return '{'+','.join(str(x) for x in xs)+'}'
def block(b):
    _,_,op,n,f=b
    assert 0<=int(n)<2**58 and 0<=int(f)<2**58
    return seq([['burn','mint','send','approve'].index(op),n,f])
def exhibit(r):
    h=[x-41215000 for x in r['heights']]
    assert 0<=r['metric']<5 and len(h)<=3 and all(480<=x<=1366 for x in h)
    assert abs(int(r['amount']))<2**60
    assert r['text'].isascii() and r['text'].isprintable()
    assert sum(k in r for k in ['transfer','cash'])==int(not h)
    return seq([json.dumps(r['text']),json.dumps(data(r,index)),r['metric'],len(h),seq(h),r['amount'],
                r.get('transfer',0),seq(r.get('cash',[-1,-1,-1]))])
(s/'questions.hpp').write_text('constexpr unsigned char pins32[]='+seq(bytes.fromhex(pins))+';\n'
    +'constexpr unsigned char tip32[]='+seq(bytes.fromhex(tip))+';\n'
    +'static const audit::Block blocks32[]={\n'+',\n'.join(map(block,blocks))+'};\n'
    +'static const audit::Claim claims32[]={\n'+',\n'.join(map(exhibit,rows))+'};\n')
for f in ['lab.cpp','rules.hpp','infer.hpp']:shutil.copyfile('ledger32/'+f,s/f)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (p/'q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-I../../..',
    '-o','build/ledger32.wasm','specialist/lab.cpp','build/p5/q4.o','../../../build/25/digest.o')
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
out=P('build/ledger32.wasm')
shutil.copyfile(m/'build/ledger32.wasm',out)
with out.open('ab') as f:
    for name,path in [('candid:service','ledger32/ledger32.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+name).encode())+P(path).read_bytes()))
assert out.stat().st_size<100*1024*1024
shutil.copyfile(out,'deploy/ledger32/ledger32.wasm')
print(out,len(rows),hashlib.sha256(out.read_bytes()).hexdigest())

target=P('ledger32/manifest.json')
values={'files':hashes,'pins':pins,'tip':tip,'wasm':sha(out)}
if target.exists():assert values==json.loads(target.read_bytes())
else:target.write_text(json.dumps(values,indent=2)+'\n')
