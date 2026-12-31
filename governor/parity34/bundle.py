"""Build the bounded query-only Training Lab worker, without predictions or scoring labels."""
from fit import read,restore,freeze,sha,src,m,s,out
import os,json,subprocess as sp,shutil
from pathlib import Path as P
restore()
sp.run(['node','parity34/constants.mjs'],check=True)
const=(out/'constants.json').read_bytes()
d=json.loads(const)
files=['parity34/'+f for f in ['PROTOCOL.md','cases.json','rules.json','lessons.txt','train-worlds.json','weights.csv',
    'fit.py','native.cpp','infer.hpp','lab.cpp','search.hpp','economy.mjs','constants.mjs','prepare.mjs']]
files+=['cashflow/nns.json','cashflow/window.json','cashflow/model.mjs','cashflow/audit.mjs','economics/observations.json',
    'revenue/design.json','optimizer/replay.mjs','specialist/transformer.hpp','specialist/codec.hpp','specialist/pack.py']
hashes={f:sha(P(f).read_bytes()) for f in files}
pins=sha(bytes.fromhex(''.join(hashes.values())+sha(const)))
def seq(xs):return '{'+','.join(str(x) for x in xs)+'}'
def exhibit(r):
    assert 0<=r['world']<12 and 0<=r['allow']<16 and len(r['text'])<180
    return seq([json.dumps(r['text']),r['world'],r['allow']])
assert len(d['rates'])==240 and len(d['worlds'])==12 and len(d['offers'])==3
(s/'grid34.hpp').write_text('constexpr unsigned char pins[]='+seq(bytes.fromhex(pins))+';\n'+
 ''.join('constexpr double '+k+'='+str(v)+';\n' for k,v in d['constants'].items())+
 'constexpr int maxSaving=%d,maxAdded=%d;\n'%(d['maxSaving'],d['maxAdded'])+
 'constexpr double rates[]='+seq(d['rates'])+';\n'+
 'constexpr Offer offers[]='+seq(map(seq,d['offers']))+';\n'+
 'constexpr Scenario worlds[]='+seq(map(seq,d['worlds']))+';\n'+
 'constexpr Case cases[]='+seq(map(exhibit,read('cases')))+';\n')
for name in ['search.hpp','lab.cpp']:shutil.copyfile(src/name,s/name)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (m/'build/p5/q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','build-obj','../../../economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=../../../build/34/digest.o')
dest=P('deploy/parity34/parity34.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(dest.resolve()),
    'specialist/lab.cpp','build/p5/q4.o','../../../build/34/digest.o')
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
with dest.open('ab') as f:
    for section,path in [('candid:service','parity34/parity34.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+section).encode())+P(path).read_bytes()))
assert dest.stat().st_size<100*1024*1024
manifest=dict(files=hashes,constants=sha(const),pins=pins,wasm=sha(dest.read_bytes()))
freeze(src/'manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
print(dest,dest.stat().st_size,manifest['wasm'])
