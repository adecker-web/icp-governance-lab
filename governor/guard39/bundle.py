"""Generate the portable lab worker from immutable cases, accounts and trained coefficients."""
from fit import read,restore,freeze,sha,src,m,s,out
import os,json,subprocess as sp,shutil
from pathlib import Path as P
restore()
const=sp.check_output(['node','--input-type=module','-e',"""import {scenarios,tickets,drills} from './guard39/policy.mjs';
import {models} from './guard39/models.mjs';
console.log(JSON.stringify({scenarios,tickets,drills,models}))"""])
d=json.loads(const)
files=['guard39/'+f for f in ['PROTOCOL.md','cases.json','training.json','weights.json','fit.py','restore.py','native.cpp','infer.hpp','lab.cpp','engine.hpp','bundle.py','models.mjs','policy.mjs','guard39.did']]
files+=['specialist/transformer.hpp','specialist/codec.hpp','specialist/pack.py','specialist/weights.S']
hashes={f:sha(P(f).read_bytes()) for f in files}
pins=sha(bytes.fromhex(''.join(hashes.values())+sha(const)))
def seq(xs):
    if isinstance(xs,list):return '{'+','.join(seq(x) for x in xs)+'}'
    return json.dumps(xs)
models=d['models']
assert len(d['scenarios'])==36 and len(d['drills'])==8 and len(d['tickets'])==12 and len(read('cases'))==43
assert all(len(m['samples'])==120 and all(len(t['x'])<=64 and t['y']==1-i%2 for i,t in enumerate(m['samples'])) for m in models)
(s/'inputs.hpp').write_text('constexpr u8 pins[]='+seq(list(bytes.fromhex(pins)))+';\n'+
 'constexpr const char* cases[43]='+seq([r['text'] for r in read('cases')])+';\n'+
 'constexpr World worlds[36]='+seq([[r['state'],r['request'],r['groups']] for r in d['scenarios']])+';\n'+
 'constexpr u32 ticket[12][3]='+seq(d['tickets'])+';\n'+
 'constexpr Drill drills[8]='+seq(d['drills'])+';\n'+
 ''.join('constexpr int '+k+'[2][1025]='+seq([m[k] for m in models])+';\n' for k in ['bayes','linear'])+
 'constexpr u16 examples[2][120][65]='+seq([[[len(t['x']),*t['x']] for t in m['samples']] for m in models])+';\n')
for name in ['engine.hpp','lab.cpp']:shutil.copyfile(src/name,s/name)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (m/'build/p5/q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','build-obj',str(P('economics/digest.zig').resolve()),'-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin='+str((out/'digest.o').resolve()))
dest=P('deploy/guard39/guard39.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(dest.resolve()),
    'specialist/lab.cpp','build/p5/q4.o',str((out/'digest.o').resolve()))
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
with dest.open('ab') as f:
    for section,path in [('candid:service','guard39/guard39.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+section).encode())+P(path).read_bytes()))
assert dest.stat().st_size<100*1024*1024
manifest=dict(files=hashes,constants=sha(const),pins=pins,wasm=sha(dest.read_bytes()))
freeze(src/'manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
print(dest,dest.stat().st_size,manifest['wasm'])
