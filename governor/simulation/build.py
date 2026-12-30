"""Pin the same three existing observers used by public verification."""
import hashlib,json,os,re,subprocess as sp
from pathlib import Path as P
d=P('build/18')
d.mkdir(exist_ok=True,parents=True)
def read(k):
    v=os.environ.get(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',v)
    return v
keys=['evidence','rollback','learning']
ids=[read("learner" if k=="learning" else k) for k in keys]
assert len(set(ids))==len(keys)
def node(src):
    return json.loads(sp.check_output(['node','--input-type=module','-e',src]))
fits=node('const keys='+json.dumps(keys)+';console.log(JSON.stringify(await Promise.all(keys.map(async k=>(await import("./"+k+"/api.mjs")).FIT))))')
# Embed only the frozen forecast inputs. The on-chain reconstruction has no labels.
cases=node("""import {history} from './simulation/history.mjs';
console.log(JSON.stringify(history.map(x=>[Number(x.id),x.input.start,x.input.target,x.input.risks,x.input.guard])))""")
data=',\n'.join('{id=%d;input={start=%d;target=%d;risks=%s;guard=%s}}'%(i,a,b,json.dumps(r),str(g).lower()) for i,a,b,r,g in cases)
(d/'Archive.mo').write_text('import M "Decision";module {public let rows:[M.Example]=['+data+']}\n')
for f in ('simulation/Simulator.mo','simulation/Decision.mo','rapid/Receipt.mo','rapid/Rules.mo'):
    (d/P(f).name).write_bytes(P(f).read_bytes())
sources=json.dumps(ids,separators=(',',':'))
profiles=json.dumps(fits,separators=(',',':'))
fit=hashlib.sha256((sources+profiles).encode()+b''.join((d/f).read_bytes() for f in ['Decision.mo','Simulator.mo','Receipt.mo','Rules.mo','Archive.mo'])).hexdigest()
(d/'Pins.mo').write_text('module {public let sources:[Text]='+sources+';public let profiles:[Text]='+profiles+';public let fit="'+fit+'"}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src','--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/simulator.wasm',str(d/'Simulator.mo')],check=True)
P('deploy/simulator/simulator.wasm').write_bytes(P('build/simulator.wasm').read_bytes())
print('fit',fit)
print('module',hashlib.sha256(P('build/simulator.wasm').read_bytes()).hexdigest())
