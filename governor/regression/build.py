"""Build the isolated test observer and its historical packets."""
from pathlib import Path as P
import os,json,hashlib,re,subprocess as sp
d=P('build/12')
d.mkdir(exist_ok=True,parents=True)
def canister(k):
    s=os.getenv(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',s)
    return s
source=canister('rollback')
model=canister('planner')
params=['regression/Plan.mo','regression/Regression.mo','regression/adapter.csv','regression/fixtures.hpp','build/planner.wasm']
fit=hashlib.sha256(b''.join(P(f).read_bytes() for f in params)).hexdigest()
(d/'Bindings.mo').write_text(f'module {{public let fit="{fit}";public let source="{source}";public let model="{model}";}}\n')
for f in ('rapid/Journal.mo','rapid/Rules.mo','rapid/Receipt.mo',*params[:2]):
    (d/P(f).name).write_text(P(f).read_text().replace('../rapid/',''))
limits=json.load(open('rollback/limits.json'))
packets=json.load(open('rollback/packets.json'))
base={r[0]:r[8][0][2] for r in json.load(open('evidence/history.json')) if r[8]}
output=json.load(open('rollback/outputs.json'))
def lim(v):
    z=limits[v]
    h=''.join('\\'+z['digest'][i:i+2] for i in range(0,64,2))
    return '{caps='+str(z['caps'])+';digest="'+h+'";at=now}'
items=[]
for x in packets:
    i=x['id']
    if i not in (144218,144228,144241,144263,144308):continue
    assert output[str(i)][2]==1 and output[str(i)][3]>=20 and not x['failed'] and 'no new conflict' in x['prompt']
    items.append('''{id=%s;filed=%s;deadline=0;reverse=%s;rules=%s;chance=%s;requested={old="%s";next="%s";bp=%d};
      example=true;reason="";prompt=%s;context=%s;previous=%s;candidate=%s;score={J.pending with at=now;stance=1;margin=%s}}'''%(i,x['filed'],base[i],base[i],base[i]+250,x['old'],x['next'],x['bp'],json.dumps(x['prompt']),json.dumps(x['context']),lim(x['old']),lim(x['next']),output[str(i)][3]))
(d/'Cases.mo').write_text('import S "Plan";import J "Journal";module {public func get(now:Nat64):[S.Stage]{[\n'+',\n'.join(items)+']}}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
 '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/regression.wasm',str(d/'Regression.mo')],check=True)
P('deploy/regression/regression.wasm').write_bytes(P('build/regression.wasm').read_bytes())
print('fit',fit)
