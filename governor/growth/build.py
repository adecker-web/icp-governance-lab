"""Build the Phase 27 canister from the fixed inputs, without any fitted outputs."""
import hashlib,json,os,subprocess,shutil
from pathlib import Path as P
def run(*cmd):subprocess.run(cmd,check=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def series(xs):return '{'+','.join(map(str,xs))+'}'
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
root=P('build/27')
root.mkdir(parents=True,exist_ok=True)
run('python3','optimizer/build.py')
pins=''.join(map(sha,['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json','growth/design.json']))
assert pins[:256]==json.loads(P('demand/manifest.json').read_text())['pins']
assert pins[256:]=='b39b14e4ed6a8ac9616882855ed225c898029d516b61218e009764d8af7d3a29'
d=json.loads(P('growth/design.json').read_text())
fx=json.loads(P('demand/design.json').read_text())['usdPerXdr']
assert [len(d[k]) for k in ('fields','pickFields','cases','channels')]==[52,8,8,3]
assert d['deadline']+d['evidence']==48 and d['years']==20 and d['mixDivisor']==4
def channel(c):
 return series([c[k] for k in ['opportunities','pilot','close','agents','lag','perLeadUsd','fixedUsd']]+[series(c['churn'])])
(root/'growth.hpp').write_text('constexpr unsigned char digests[]='+series(bytes.fromhex(pins))+';\n'
    +'constexpr double usd='+str(fx)+',premiumLoss='+str(d['priceShock'])+';\n'
    +'constexpr int target=%d,monthly=%d,ramp=%d,deadline=%d,world=%d;\n'%(d['target'],d['monthlyUsd'],d['ramp'],d['deadline'],d['world'])
    +'constexpr int goals[]='+series(d['goals'])+',support[]='+series(d['supportUsd'])+';\n'
    +'constexpr Channel channels[]='+series(map(channel,d['channels']))+';\n'
    +'constexpr Case tests[]='+series(series(x[1:]) for x in d['cases'])+';\n')
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(P('build/25/global').resolve()),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
wasm=P('build/growth.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-Ibuild/27','-o',str(wasm),
    'growth/lab.cpp','build/25/digest.o')
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('growth/growth.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/growth/growth.wasm')
print('Growth',sha(wasm),wasm.stat().st_size,'bytes')
