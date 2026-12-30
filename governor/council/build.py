"""Build the isolated test observer and its historical packets."""
from pathlib import Path as P
import os,json,hashlib,re,subprocess as sp
d=P('build/16')
d.mkdir(exist_ok=True,parents=True)
def canister(k):
    s=os.getenv(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',s)
    return s
source=canister('differential')
lexical=canister('lexical')
trigram=canister('trigram')
assert len({lexical,trigram,source})==3
params=['council/Runtime.mo','council/Council.mo','council/Pact.mo','council/Network.mo','build/lexical.wasm','build/trigram.wasm']
fixture=P('adaptive/workloads.sha256').read_text().strip()
fit=hashlib.sha256(b''.join(P(f).read_bytes() for f in params)).hexdigest()
(d/'Bindings.mo').write_text(f'module {{public let fixture="{fixture}";public let fit="{fit}";public let source="{source}";public let lexical="{lexical}";public let trigram="{trigram}";}}\n')
for f in ('src/Policy.mo','src/Motions.mo','council/Network.mo','rapid/Journal.mo','rapid/Rules.mo','rapid/Receipt.mo',*params[:3]):
    (d/P(f).name).write_text(P(f).read_text().replace('../rapid/','').replace('../src/',''))
pairs=json.loads(sp.check_output(['node','--input-type=module','-e',"import{archive}from './council/history.mjs';console.log(JSON.stringify(archive))"]))
cases=[];table=[]
for x in pairs:
    fields=';'.join(k+'='+json.dumps(x[k],ensure_ascii=False) for k in ('id','at','old','next','prompt','context','second','fallback'))
    cases.append('{'+fields+';example=true}')
    table.append('if(id==%s)return "%s";'%(x['id'],x['packet']))
(d/'Cases.mo').write_text('import S "Runtime";module {public func get():[S.Input]{['+',\n'.join(cases)+']};public func packet(id:Nat64):Text{'+''.join(table)+'""}}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
 '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/council.wasm',str(d/'Council.mo')],check=True)
P('deploy/council/council.wasm').write_bytes(P('build/council.wasm').read_bytes())
print('fit',fit)
