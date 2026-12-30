"""Build the read-only forecaster with resolved public canister addresses."""
import json, hashlib, subprocess as sp,os,re
from pathlib import Path as P
d=P('build/11')
d.mkdir(exist_ok=True,parents=True)
def canister(k):
    s=os.getenv(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',s)
    return s
source=canister('evidence')
model=canister('scout')
params=['rollback/Signal.mo','rollback/Feeds.mo','rollback/Rollback.mo','rollback/adapter.csv','build/scout.wasm']
fit=hashlib.sha256(b''.join(P(f).read_bytes() for f in params)).hexdigest()
(d/'Manifest.mo').write_text(f'module {{public let fit="{fit}";public let source="{source}";public let model="{model}";}}\n')
for f in ('src/Policy.mo','src/Motions.mo','rapid/Journal.mo','rapid/Rules.mo','rapid/Receipt.mo',*params[:3]):
    (d/P(f).name).write_text(P(f).read_text().replace('../src/','').replace('../rapid/',''))
limits=json.load(open('rollback/limits.json'))
packets=json.load(open('rollback/packets.json'))
base={r[0]:r[8][0][2] for r in json.load(open('evidence/history.json')) if r[8]}
def lim(v):
    z=limits[v]
    h=''.join('\\'+z['digest'][i:i+2] for i in range(0,64,2))
    return '{caps='+str(z['caps'])+';digest="'+h+'";at=now}'
items=[]
for x in packets:
    if x['id'] not in (144962,144973,145003,145475):continue
    i=x['id']
    items.append('''S.create({id=%s;filed=%s;issued=now;deadline=0;reverse=%s;requested={old="%s";next="%s";bp=%d}},
      true,now,%s,%s,%s,%d,%d,%s,%s,"")'''%(i,x['filed'],base[i],x['old'],x['next'],x['bp'],x['election'],x['ref'],json.dumps(x['line']),x['passed'],x['failed'],lim(x['old']),lim(x['next'])))
(d/'Examples.mo').write_text('import S "Signal";module {public func get(now:Nat64):[S.Row]{[\n'+',\n'.join(items)+']}}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src',
 '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/rollback.wasm',str(d/'Rollback.mo')],check=True)
P('deploy/rollback/rollback.wasm').write_bytes(P('build/rollback.wasm').read_bytes())
print('fit',fit)
