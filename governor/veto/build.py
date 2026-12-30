"""Pin the two existing observers used by public verification."""
import hashlib,json,os,re,subprocess as sp
from pathlib import Path as P
d=P('build/19')
d.mkdir(exist_ok=True,parents=True)
def read(k):
    v=os.environ.get(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',v)
    return v
keys=['rollback','simulation']
ids=[read("simulator" if k=="simulation" else k) for k in keys]
assert len(set(ids))==len(keys)
def node(src):
    return json.loads(sp.check_output(['node','--input-type=module','-e',src]))
fits=node('const keys='+json.dumps(keys)+';console.log(JSON.stringify(await Promise.all(keys.map(async k=>(await import("./"+k+"/api.mjs")).FIT))))')
# Embed only the frozen forecast inputs. The on-chain reconstruction has no labels.
cases=node("""import {history} from './veto/history.mjs';
console.log(JSON.stringify(history.map(x=>[Number(x.id),x.input])))""")
data=',\n'.join('{id=%d;input={control=%d;chance=%d;guard=%s;choice=%d;votes=%s}}'%(
    i,x['control'],x['chance'],str(x['guard']).lower(),x['choice'],json.dumps(x['votes'])) for i,x in cases)
(d/'Archive.mo').write_text('import M "Decision";module {public let rows:[M.Example]=['+data+']}\n')
for f in ('veto/Veto.mo','veto/Decision.mo','rapid/Receipt.mo'):
    (d/P(f).name).write_bytes(P(f).read_bytes())
sources=json.dumps(ids,separators=(',',':'))
profiles=json.dumps(fits,separators=(',',':'))
fit=hashlib.sha256((sources+profiles).encode()+b''.join((d/f).read_bytes() for f in ['Decision.mo','Veto.mo','Receipt.mo','Archive.mo'])).hexdigest()
(d/'Pins.mo').write_text('module {public let sources:[Text]='+sources+';public let profiles:[Text]='+profiles+';public let fit="'+fit+'"}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src','--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/veto.wasm',str(d/'Veto.mo')],check=True)
P('deploy/veto/veto.wasm').write_bytes(P('build/veto.wasm').read_bytes())
print('fit',fit)
print('module',hashlib.sha256(P('build/veto.wasm').read_bytes()).hexdigest())
