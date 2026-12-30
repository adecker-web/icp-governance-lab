"""Build the SSGI optimizer. The binary contains inputs and code only."""
import hashlib
import json
import os
import shutil
import subprocess as sp
from pathlib import Path as P

root=P('build/25')
root.mkdir(parents=True,exist_ok=True)
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def run(*args):sp.run(args,check=True)
pins=sha('economics/observations.json')+sha('optimizer/design.json')
assert pins=='42e1058d193d7a0d1f411478cd39bce22194105a727a81d7153682a1618c8cacabb46897a4acd9078fafb1cfbca1377ba2a88afee15982672a590556e7956ccc'
assert sha('economics/model.hpp')=='b9c547a851d31190e7cc2f5ab2d7ec70d8c076e9ff07498bc9558d1dbc584e01'
run('python3','economics/build.py','--inputs')
d=json.loads(P('optimizer/design.json').read_bytes())
assert d['version']==25 and d['training']==16 and d['horizons']==[1,5,10,20]
assert len(d['worlds'])==24 and len(d['fields'])==12 and len(d['pickFields'])==6
handover=json.loads(P('optimizer/handover.json').read_text())
assert (handover['revision'],handover['firstPolicy'],handover['basicExit'],handover['policyCount'],handover['benchmark'])==('25.2',81,81,27,0)
assert len(handover['selectionFields'])==8 and handover['targetIsDiagnostic'] is True
assert handover['postHandover']==dict(stakeWeightedVotes=False,newGovernanceRewards=False,newGovernanceStakes=False,
    withdrawablePrincipalFraction=1,preservedMaturityFraction=1,newLiquidStakingDeposits=False,
    preserveSubnetConsensus=True,fundNodeProviders=True,aiMayRaiseIssuanceLimit=False)
pins+=sha('optimizer/handover.json')
def seq(values):return '{'+','.join(map(str,values))+'}'
code='constexpr unsigned char sources[]='+seq(bytes.fromhex(pins))+';\n'
for name in ('tariffs','agentBudgets','agentYieldScale','investment','savings','horizons'):
    code+='constexpr double '+name+'[]='+seq(d[name])+';\n'
for name in ('discount','floor','agentYears','training'):
    code+='constexpr auto '+name+'='+str(d[name])+';\n'
code+='constexpr World worlds[]={\n'+',\n'.join(seq(r[1:]) for r in d['worlds'])+'};\n'
(root/'grid.hpp').write_text(code)
os.environ.update(ZIG_GLOBAL_CACHE_DIR=str(root.resolve()/'global'),ZIG_LOCAL_CACHE_DIR=str(root.resolve()/'local'))
run('zig','build-obj','economics/digest.zig','-target','wasm32-freestanding','-O','ReleaseSmall','-femit-bin=build/25/digest.o')
wasm=P('build/optimizer.wasm')
run('zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
    '-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory',
    '-Wl,-z,stack-size=131072','-Wl,--strip-all','-Ibuild/24','-Ibuild/25','-o',str(wasm),'optimizer/lab.cpp','build/25/digest.o')
def leb(n):return bytes([(n&127)|(128 if n>=128 else 0)])+(leb(n>>7) if n>=128 else b'')
def field(b):return leb(len(b))+b
with wasm.open('ab') as f:f.write(b'\0'+field(field(b'icp:public candid:service')+P('optimizer/optimizer.did').read_bytes()))
assert wasm.stat().st_size<65536
shutil.copyfile(wasm,'deploy/optimizer/optimizer.wasm')
print('Optimizer',sha(wasm),wasm.stat().st_size,'bytes')
