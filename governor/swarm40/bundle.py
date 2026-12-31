"""Compile the bounded Phase 40 queue. Excludes evaluation answers and predictions."""
from fit import read,restore,freeze,sha,src,m,s,out
import os,json,subprocess as sp,shutil
from pathlib import Path as P
restore()
def js(code):
    return sp.check_output(['node','--input-type=module','-e',code])
const=js("import {constants} from './swarm40/evidence.mjs';console.log(JSON.stringify(constants()))")
d=json.loads(const)
q=read('cases')
assert len(q)==49 and len(d['rows'])==32 and len(d['claims'])==256
assert all(0<int(r[8])<2**64//100 and int(r[6])+int(r[7])<=int(r[8]) for r in d['rows'])
files=['swarm40/'+f for f in ['PROTOCOL.md','cases.json','extra.json','weights.json','advisors.b64','fit.py','restore.py','native.cpp','infer.hpp','fork.hpp','branch.cpp','lab.cpp','words.hpp','bundle.py','models.mjs','nns.mjs','tallies.json','evidence.mjs','swarm40.did']]
files+=['guard39/'+f for f in ['weights.json','training.json','models.mjs','policy.mjs']]
files+=['specialist/transformer.hpp','specialist/codec.hpp','specialist/pack.py','specialist/weights.S','economics/digest.zig']
hashes={f:sha(P(f).read_bytes()) for f in files}
pins=sha(bytes.fromhex(''.join(hashes.values())+sha(const)))
def seq(xs):
    if isinstance(xs,list):return '{'+','.join(seq(x) for x in xs)+'}'
    return json.dumps(xs)
def words(name,source):
    models=json.loads(js("import {models} from './"+source+"/models.mjs';console.log(JSON.stringify(models))"))
    count=len(models[0]['samples'])
    assert all(len(a['samples'])==count and all(len(t['x'])<128 and t['y']==1-i%2 for i,t in enumerate(a['samples'])) for a in models)
    return ''.join('constexpr int '+name+k.title()+'[2][1025]='+seq([a[k] for a in models])+';\n' for k in ['bayes','linear'])+(
     'constexpr u16 '+name+'Examples[2]['+str(count)+'][128]='+seq([[[len(t['x']),*t['x']] for t in a['samples']] for a in models])+';\n')
restrict=json.loads(js("""import {mixed} from './swarm40/evidence.mjs';import q from './swarm40/cases.json' with {type:'json'};console.log(JSON.stringify(q.map(r=>+mixed(r.text))))"""))
(s/'inputs.hpp').write_text('constexpr u8 pins[]='+seq(list(bytes.fromhex(pins)))+';\n'+
 'constexpr const char* cases[49]='+seq([r['text'] for r in q])+';\n'+
 'constexpr u8 restricted[49]='+seq(restrict)+';\n'+
 'constexpr int width[5]='+seq(d['sizes'])+';\n'+
 'constexpr u64 tallies[32][9]='+seq([list(map(int,r)) for r in d['rows']])+';\n'+
 'constexpr u64 claims[256]='+seq(list(map(int,d['claims'])))+';\n'+words('old','guard39')+words('new','swarm40'))
for name in ['words.hpp','fork.hpp','lab.cpp']:shutil.copyfile(src/name,s/name)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (m/'build/p5/q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','build-obj',str(P('economics/digest.zig').resolve()),'-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin='+str((out/'digest.o').resolve()))
dest=P('deploy/swarm40/swarm40.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(dest.resolve()),
    'specialist/lab.cpp','build/p5/q4.o',str((out/'digest.o').resolve()))
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
with dest.open('ab') as f:
    for section,path in [('candid:service','swarm40/swarm40.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+section).encode())+P(path).read_bytes()))
assert dest.stat().st_size<100*1024*1024
manifest=dict(files=hashes,constants=sha(const),pins=pins,wasm=sha(dest.read_bytes()))
freeze(src/'manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
print(dest,dest.stat().st_size,manifest['wasm'])
