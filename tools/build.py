"""Build an ICP canister with controller-only writes by default."""
from pathlib import Path
import os,subprocess,sys
subprocess.check_call([sys.executable,'tools/pack.py'])
def leb(x):
    return bytes([(x&127)|(128 if x>=128 else 0)]) + (leb(x>>7) if x>=128 else b'')
def string(s): return leb(len(s))+s
out=Path("build/trainer.wasm")
cmd=['zig','c++','-std=c++20','-target','wasm32-freestanding','-O3','-nostdlib','-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(out),'src/trainer.cpp']
limit=int(os.environ.get('WIDTH_LIMIT','256' if os.getenv('GOVERNANCE_DEMO')=='1' else '5632'))
assert 128<=limit<=8256
cmd.insert(2,'-DWIDTH_LIMIT='+str(limit))
demo=os.getenv('GOVERNANCE_DEMO')=='1'
if demo:
    cmd.insert(2,'-DGOVERNANCE_DEMO')
subprocess.check_call(cmd)
section=string(b'icp:public candid:service')+Path('trainer.did' if demo else 'builds/train.did').read_bytes()
out.write_bytes(out.read_bytes()+b'\0'+string(section))
print('Built',out,out.stat().st_size,'bytes')
