"""Build the Phase 28 canister from the fixed inputs, without any fitted outputs."""
import hashlib,json,os,subprocess,shutil
from pathlib import Path as P
def run(*cmd):subprocess.run(cmd,check=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def series(xs):return '{'+','.join(map(str,xs))+'}'
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
root=P('build/28')
root.mkdir(parents=True,exist_ok=True)
run('python3','growth/build.py')
files=['economics/observations.json','optimizer/design.json','optimizer/handover.json',
       'demand/design.json','growth/design.json','products/design.json','products/capacity.json']
pins=''.join(map(sha,files))
assert pins[:320]==json.loads(P('growth/manifest.json').read_text())['pins']
assert pins[320:]=='e9be80a5b6465d826a19035d1179f5f99914283f590c955a3c9f9370056c5f4567dad493e9adbd4b10e978a62595aa4d96b7158767fcbecf1b99118054cef1cf'
d=json.loads(P(files[-2]).read_text())
cap=json.loads(P(files[-1]).read_text())
assert [len(d[k]) for k in ('fields','pickFields','cases','services')]==[37,10,8,6]
assert d['parts']==5 and d['growthPlan']==288 and d['monthlyUsd']==100
# Compile the unmodified growth function with a separate target table.
old=P('build/27/growth.hpp').read_text()
assert 'goals[]={42605,46866}' in old
(root/'growth.hpp').write_text(old.replace('goals[]={42605,46866}','goals[]={42605,%d}'%d['goal']))
def constants(m):return 'constexpr double '+','.join(k+'='+str(v) for k,v in m.items())+';\n'
(root/'products.hpp').write_text('constexpr unsigned char pins[]='+series(bytes.fromhex(pins))+';\n'
 +constants({k:d[k] for k in ['goal','seconds','buyerHurdle','minuteUsd','vendorFloor']})
 +constants({k+'Fee' if k in ('ingress','sign') else k:v for k,v in d['rates'].items()})+constants(d['limits'])
 +'constexpr Service offers[]='+series(series(x[2:-1]) for x in d['services'])+';\n'
 +'constexpr Scenario scenarios[]='+series(series(x[1:]) for x in d['cases'])+';\n'
 +'constexpr Subnet sample[]='+series(series(x[1:]) for x in cap['rows'])+';\n')
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(P('build/25/global').resolve()),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
wasm=P('build/products.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-Ibuild/28','-o',str(wasm),
    'products/lab.cpp','build/25/digest.o')
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('products/products.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/products/products.wasm')
print('Products',sha(wasm),wasm.stat().st_size,'bytes')
