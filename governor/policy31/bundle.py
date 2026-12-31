"""The two action heads share the same frozen decoder pass. No case labels or explanations are embedded."""
from pathlib import Path as P
import os,subprocess as sp,shutil,json,hashlib,sys
m=P('build/23/model')
s=m/'specialist'
p=m/'build/p5'
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
files=['review30/lessons.json','review30/action.csv','policy31/lessons.json','policy31/weights.csv','policy31/cases.json']
hashes={f:sha(f) for f in files}
pins=hashlib.sha256(bytes.fromhex(''.join(hashes.values()))).hexdigest()
ledger=json.loads(P('revenue/manifest.json').read_bytes())['sha']
rows=json.loads(P('policy31/cases.json').read_bytes())
assert len(rows)==40
def seq(xs):return '{'+','.join(str(x) for x in xs)+'}'
def exhibit(r):
    t,k,v=r['text'],r['kind'],r['facts']
    assert t.isascii() and t.isprintable() and 0<len(t)<=165
    assert 0<=k<6 and len(v)==[6,5,6,8,8,4][k]
    assert all(x is None or type(x)==int and 0<=x<=100000000 for x in v)
    return '{'+json.dumps(t)+','+str(k)+','+seq(-1 if x is None else x for x in v)+'}'
(s/'questions.hpp').write_text('constexpr unsigned char pins31[]='+seq(bytes.fromhex(pins))+';\n'
    +'constexpr unsigned char expectedLedger[]='+seq(bytes.fromhex(ledger))+';\n'
    +'static const phase31::Case cases31[]={\n'+',\n'.join(map(exhibit,rows))+'};\n')
for f in ['lab.cpp','rules.hpp']:shutil.copyfile('policy31/'+f,s/f)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (p/'q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-I../../..','-I../../../build/24','-I../../../build/30',
    '-o','build/policy31.wasm','specialist/lab.cpp','build/p5/q4.o','../../../build/25/digest.o')
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
out=P('build/policy31.wasm')
shutil.copyfile(m/'build/policy31.wasm',out)
with out.open('ab') as f:
    for name,path in [('candid:service','policy31/policy31.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+name).encode())+P(path).read_bytes()))
assert out.stat().st_size<100*1024*1024
shutil.copyfile(out,'deploy/policy31/policy31.wasm')
print(out,len(rows),hashlib.sha256(out.read_bytes()).hexdigest())

target=P('policy31/manifest.json')
values={'files':hashes,'pins':pins,'ledger':ledger,'wasm':sha(out)}
if target.exists():assert values==json.loads(target.read_bytes())
else:target.write_text(json.dumps(values,indent=2)+'\n')
