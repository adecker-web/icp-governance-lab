"""Reproduce Phase 26 using the same measured inputs and compiler as Phase 25."""
from pathlib import Path as P
import os,hashlib,json,subprocess,shutil
def run(*cmd):subprocess.run(cmd,check=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def series(xs):return '{'+','.join(map(str,xs))+'}'
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
root=P('build/26')
root.mkdir(parents=True,exist_ok=True)
run('python3','optimizer/build.py')
pins=''.join(map(sha,['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json']))
assert pins[:192]==json.loads(P('optimizer/manifest.json').read_text())['pins']
assert pins[192:]=='63f889f32749e8ca8f1067ffd8554b6e15e72c72468eabc0bffabbb335590cf6'
d=json.loads(P('demand/design.json').read_bytes())
assert [len(d[k]) for k in ('fields','tierFields','pickFields')]==[23,4,7]
assert all(v%d['incrementXdr']==0 for v in d['tiersXdr'])
(root/'demand.hpp').write_text('constexpr unsigned char digests[]='+series(bytes.fromhex(pins))+';\n'
    +'constexpr int tiersXdr[]='+series(d['tiersXdr'])+';\n'
    +'constexpr int step=%d,limit=%d,contraction=%d;\n'%(d['incrementXdr'],d['capXdr'],d['minimumContractionIcp']))
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(P('build/25/global').resolve()),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
wasm=P('build/demand.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-Ibuild/26','-o',str(wasm),
    'demand/lab.cpp','build/25/digest.o')
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('demand/demand.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/demand/demand.wasm')
print('Demand',sha(wasm),wasm.stat().st_size,'bytes')
