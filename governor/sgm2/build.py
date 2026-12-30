"""Pin the single SSGI model identity, its worker binary and read-only data sources."""
from pathlib import Path as P
import re,hashlib,json,os,sys,subprocess as sp
fixture='--fixture' in sys.argv
def value(role):
    return os.getenv(role.upper()+'_ID') or json.loads(P(f'deploy/{role}/.icp/data/mappings/ic.ids.json').read_text())['governance-'+role]
keys=['sgm']
sources=[value(k) for k in keys]
def js(code):
    return json.loads(sp.check_output(['node','--input-type=module','-e',code]))
profiles=js("console.log(JSON.stringify(await Promise.all("+json.dumps(keys)+".map(async k=>(await import('./'+k+'/api.mjs')).FIT))))")
assert all(re.fullmatch('[0-9a-f]{64}',v) for v in profiles)
d=P('build/22')
d.mkdir(exist_ok=True,parents=True)
model='aaaaa-aa' if fixture else value('inference2')
ids=sources+[value('sgm2'),model]
assert len(set(ids))==len(ids)
if not fixture:
    assert all(re.fullmatch('[a-z0-9-]+-cai',v) for v in ids)
    caller=js("import {Principal} from '@icp-sdk/core/principal';console.log(JSON.stringify([...Principal.fromText('"+value('sgm2')+"').toUint8Array()]))")
    assert (d/'model/build/p5/caller.hpp').read_text().strip()=='static const unsigned char allowed[]={'+','.join(map(str,caller))+'};'
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
files=['sgm/Decision.mo','sgm2/GovernanceModel.mo','rapid/Receipt.mo']
for name in files:(d/P(name).name).write_bytes(P(name).read_bytes())
decision=d/'Decision.mo'
decision.write_text(decision.read_text().replace('ssgi21.1','ssgi22.1'))
worker='LOCAL ONLY' if fixture else digest(P('build/inference2.wasm'))
fit=hashlib.sha256(json.dumps([ids,profiles,worker,digest(P('sgm2/adapter.csv'))]+[digest(d/P(k).name) for k in files],separators=(',',':')).encode()).hexdigest()
(d/'Pins.mo').write_text('module {public let sources:[Text]='+json.dumps(sources)+';public let profiles:[Text]='+json.dumps(profiles)+';public let model="'+model+'";public let fit="'+fit+'"}\n')
out=d/'test-build.wasm' if fixture else P('build/sgm2.wasm')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src','--idl','--stable-types','--public-metadata','candid:service','--release','-o',str(out),str(d/'GovernanceModel.mo')],check=True)
if not fixture:P('deploy/sgm2/sgm2.wasm').write_bytes(out.read_bytes())
print('fit',fit)
print('worker',worker)
print('module',digest(out))
