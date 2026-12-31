"""Build the Phase 29 canister from the fixed inputs, without any fitted outputs."""
import hashlib,json,os,subprocess,shutil
from pathlib import Path as P
def run(*cmd):subprocess.run(cmd,check=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def series(xs):return '{'+','.join(map(str,xs))+'}'
def leb(n):return bytes([(n&127)|(129 if n>=129 else 0)])+(leb(n>>7) if n>=129 else b'')
def field(b):return leb(len(b))+b
root=P('build/29')
root.mkdir(parents=True,exist_ok=True)
run('python3','growth/build.py')
files=['economics/observations.json','optimizer/design.json','optimizer/handover.json',
       'demand/design.json','growth/design.json','products/design.json','products/capacity.json','verification/design.json']
pins=''.join(map(sha,files))
assert pins[:448]==json.loads(P('products/manifest.json').read_text())['pins']
assert pins[448:]=='13e1907820df281d78fd31e1afa0cdf27023a292f34dba6f324854316f907289'
prior,cap,d=[json.loads(P(f).read_text()) for f in files[-3:]]
assert [len(d[k]) for k in ('fields','pickFields','cases','services','fixtures')]==[36,10,8,6,48]
assert d['growthPlan']==282 and d['tariff']==1 and d['price']==100
old=P('build/27/growth.hpp').read_text()
assert 'goals[]={42605,46866}' in old
(root/'growth.hpp').write_text(old.replace('goals[]={42605,46866}','goals[]={%d,%d}'%(d['goal'],d['book'])))
def constants(m):return 'constexpr double '+','.join(k+'='+str(v) for k,v in m.items())+';\n'
(root/'verification.hpp').write_text('constexpr unsigned char pins[]='+series(bytes.fromhex(pins))+';\n'
 +constants({k:d[k] for k in ['goal','buyer','margin','minute']})+constants({'seconds':prior['seconds']})
 +constants({k+'Fee' if k in ('ingress','sign') else k:v for k,v in prior['rates'].items()})+constants(prior['limits'])
 +'constexpr double fees[]='+series(d['feeUsd'])+';\n'
 +'constexpr Service offers[]='+series(series(x[2:]) for x in d['services'])+';\n'
 +'constexpr Test tests[]='+series(series(x[1:]) for x in d['cases'])+';\n'
 +'constexpr Fixture fixtures[]='+series(map(series,d['fixtures']))+';\n'
 +'constexpr Subnet sample[]='+series(series(x[1:]) for x in cap['rows'])+';\n')
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(P('build/25/global').resolve()),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
wasm=P('build/verification.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-Ibuild/29','-o',str(wasm),
    'verification/lab.cpp','build/25/digest.o')
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('verification/verification.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/verification/verification.wasm')
print('Verification',sha(wasm),wasm.stat().st_size,'bytes')
