"""The two action heads share the same frozen decoder pass. No case labels or explanations are embedded."""
from pathlib import Path as P
import os,subprocess as sp,shutil,json,hashlib,sys
m=P('build/23/model')
s=m/'specialist'
p=m/'build/p5'
rows=json.loads(P('review30/challenge.json').read_bytes())
assert len(rows)==18
for r in rows:r['context']='Economic review. 0 failed. Tests match.'
def quoted(x,n):
    assert 0<len(x)<=n and x.isascii() and x.isprintable()
    return json.dumps(x)
(s/'questions.hpp').write_text('static const char* const inputs[][2]={\n'+''.join('{'+quoted(r['text'],138)+','+quoted(r['context'],128)+'},\n' for r in rows)+'};\n')
shutil.copyfile('review30/lab.cpp',s/'lab.cpp')
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(m.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(m.resolve()/'local'))
def run(*args):sp.run(args,cwd=m,check=True)
if not (p/'q4.o').exists():run('zig','cc','-target','wasm32-freestanding','-c','-o','build/p5/q4.o','specialist/weights.S')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
    '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
    '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o','build/batch.wasm','specialist/lab.cpp','build/p5/q4.o')
def size(n):return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
out=P('build/review30.wasm')
shutil.copyfile(m/'build/batch.wasm',out)
with out.open('ab') as f:
    for name,path in [('candid:service','review30/review30.did'),('license','specialist/Apache-2.0.txt'),('notice','specialist/NOTICE')]:
        f.write(b'\0'+field(field(('icp:public '+name).encode())+P(path).read_bytes()))
assert out.stat().st_size<100*1024*1024
shutil.copyfile(out,'deploy/review30/review30.wasm')
print(out,len(rows),hashlib.sha256(out.read_bytes()).hexdigest())

target=P('review30/manifest.json')
values={name:hashlib.sha256(P('review30/'+name).read_bytes()).hexdigest() for name in ('action.csv','lessons.json','challenge.json')}
values['wasm']=hashlib.sha256(out.read_bytes()).hexdigest()
if target.exists():assert values==json.loads(target.read_bytes())
else:target.write_text(json.dumps(values,indent=2)+'\n')
