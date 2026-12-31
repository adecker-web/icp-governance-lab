"""Build the Phase 30 canister from the fixed inputs, without any fitted outputs."""
import hashlib,json,os,subprocess,shutil
from pathlib import Path as P
def run(*cmd):subprocess.run(cmd,check=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def series(xs):return '{'+','.join(map(str,xs))+'}'
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
root=P('build/30')
root.mkdir(parents=True,exist_ok=True)
run('python3','optimizer/build.py')
files=['economics/observations.json','optimizer/design.json','optimizer/handover.json',
       'demand/design.json','growth/design.json','products/design.json','products/capacity.json','verification/design.json']
pins=''.join(map(sha,files))
assert pins==json.loads(P('verification/manifest.json').read_text())['pins']
pins+=sha('revenue/design.json')
d=json.loads(P('revenue/design.json').read_text())
assert [len(d[k]) for k in ('fields','pickFields','cases','products')]==[39,7,12,3]
assert d['feeMax']==81 and d['months']==240
(root/'revenue.hpp').write_text('constexpr unsigned char pins[]='+series(bytes.fromhex(pins))+';\n'
 +'constexpr double price=%s,usd=%s,floorUSD=%s,increment=%s;\n'%(d['price'],d['usd'],d['margin'],d['increment'])
 +'constexpr Product offers[]='+series(series(x[2:]) for x in d['products'])+';\n'
 +'constexpr Scenario30 scenarios30[]='+series(series(x[1:]) for x in d['cases'])+';\n')
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(P('build/25/global').resolve()),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
wasm=P('build/revenue.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-Ibuild/30','-o',str(wasm),
    'revenue/lab.cpp','build/25/digest.o')
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('revenue/revenue.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/revenue/revenue.wasm')
print('Revenue',sha(wasm),wasm.stat().st_size,'bytes')
