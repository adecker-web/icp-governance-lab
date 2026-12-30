"""Pin the existing evidence sources used by public verification."""
import hashlib,json,os,re,subprocess as sp
from pathlib import Path as P
d=P('build/20')
d.mkdir(exist_ok=True,parents=True)
def read(k):
    v=os.environ.get(k.upper()+'_ID') or json.loads(P('deploy/'+k+'/.icp/data/mappings/ic.ids.json').read_text())['governance-'+k]
    assert re.fullmatch('[a-z0-9-]+-cai',v)
    return v
keys=['veto','simulation','regression','differential','adaptive','stateful','council']
ids=[read("simulator" if k=="simulation" else k) for k in keys]
assert len(set(ids))==len(keys)
def node(src):
    return json.loads(sp.check_output(['node','--input-type=module','-e',src]))
fits=node('const keys='+json.dumps(keys)+';console.log(JSON.stringify(await Promise.all(keys.map(async k=>(await import("./"+k+"/api.mjs")).FIT))))')
# Embed only the frozen forecast inputs. The on-chain reconstruction has no labels.
models=node("import {models} from './quorum/train.mjs';console.log(JSON.stringify(models))")
(d/'Trained.mo').write_text('module {public let models:[[Nat]]='+json.dumps(models)+'}\n')
cases=node("""import {history} from './quorum/history.mjs';
console.log(JSON.stringify(history.map(x=>[Number(x.id),x.input,x.omit])))""")
data=',\n'.join('{id=%d;omit=%d;input={start=%d;target=%d;control=%d;guard=%s;risks=%s;tests=%s}}'%(
    i,k,x['start'],x['target'],x['control'],str(x['guard']).lower(),json.dumps(x['risks']),json.dumps(x['tests'])) for i,x,k in cases)
(d/'Archive.mo').write_text('import M "Decision";module {public let rows:[M.Example]=['+data+']}\n')
for f in ('quorum/Quorum.mo','quorum/Decision.mo','quorum/Record.mo','rapid/Receipt.mo'):
    (d/P(f).name).write_bytes(P(f).read_bytes())
sources=json.dumps(ids,separators=(',',':'))
profiles=json.dumps(fits,separators=(',',':'))
fit=hashlib.sha256((sources+profiles).encode()+b''.join((d/f).read_bytes() for f in ['Decision.mo','Quorum.mo','Receipt.mo','Record.mo','Trained.mo','Archive.mo'])).hexdigest()
(d/'Pins.mo').write_text('module {public let sources:[Text]='+sources+';public let profiles:[Text]='+profiles+';public let fit="'+fit+'"}\n')
sp.run(['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src','--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/quorum.wasm',str(d/'Quorum.mo')],check=True)
P('deploy/quorum/quorum.wasm').write_bytes(P('build/quorum.wasm').read_bytes())
print('fit',fit)
print('module',hashlib.sha256(P('build/quorum.wasm').read_bytes()).hexdigest())
