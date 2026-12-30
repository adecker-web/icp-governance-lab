"""Pin the same four existing observers used by public verification."""
import hashlib,json,os,re,subprocess as sp
from pathlib import Path as P
d=P('build/17')
d.mkdir(exist_ok=True,parents=True)
def read(k):
    v=os.environ.get(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',v)
    return v
keys=['predict','evidence','regression','council']
ids=[read(k) for k in keys]
assert len(set(ids))==4
def node(src):
    return json.loads(sp.check_output(['node','--input-type=module','-e',src]))
fits=node('const keys='+json.dumps(keys)+';console.log(JSON.stringify(await Promise.all(keys.map(async k=>(await import("./"+k+"/api.mjs")).FIT))))')
# Reuse execution dates only in the isolated replay query. A forecast never
# imports a historical outcome into the persistent journal.
cases=node("""import {history} from './learning/history.mjs';
console.log(JSON.stringify(history.map(x=>[int(x.id),x.version,x.filed,x.end,x.prob[5],x.prob[9],x.y===1])));
function int(x){return Number(x)}""")
data=',\n'.join('{id=%d;version="%s";filed=%d;end=%d;prior=%d;base=%d;reversed=%s}'%(*v[:-1],str(v[-1]).lower()) for v in cases)
(d/'Archive.mo').write_text('module {public type Case={id:Nat64;version:Text;filed:Nat64;end:Nat64;prior:Nat;base:Nat;reversed:Bool};public let rows:[Case]=['+data+']}\n')
for f in ('learning/Learner.mo','learning/Model.mo','learning/Replay.mo','rapid/Receipt.mo','rapid/Rules.mo'):
    (d/P(f).name).write_bytes(P(f).read_bytes())
sources=json.dumps(ids,separators=(',',':'))
profiles=json.dumps(fits,separators=(',',':'))
fit=hashlib.sha256((sources+profiles).encode()+b''.join((d/f).read_bytes() for f in ['Model.mo','Learner.mo','Receipt.mo','Rules.mo','Replay.mo','Archive.mo'])).hexdigest()
(d/'Pins.mo').write_text('module {public let sources:[Text]='+sources+';public let profiles:[Text]='+profiles+';public let fit="'+fit+'"}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src','--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/learner.wasm',str(d/'Learner.mo')],check=True)
P('deploy/learner/learner.wasm').write_bytes(P('build/learner.wasm').read_bytes())
print('fit',fit)
print('module',hashlib.sha256(P('build/learner.wasm').read_bytes()).hexdigest())
