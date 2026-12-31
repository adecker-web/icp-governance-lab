"""Compile the query-only Training Lab actor and independently check the bounds."""
import os,sys,subprocess as sp,json
from pathlib import Path
from hashlib import sha256
sys.path.insert(0,'learn45')
from verify import check_file
src=Path('preflight66')
out=Path('build/66')
out.mkdir(exist_ok=True,parents=True)
dest=Path('deploy/preflight66')
sha=lambda b:sha256(b).hexdigest()
def save(name,b):
    if (src/name).exists():assert (src/name).read_bytes()==b,name
    (out/name).write_bytes(b)
assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
assert '2.3.1' in sp.check_output(['moc','--version'],text=True)
proof=check_file(src/'Bounds.lean','Bounds66')
assert proof['declarations']==12
wasm=dest/'preflight.wasm'
args=['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src']
sp.run(args+['--idl','--stable-types','--public-metadata','candid:service','--release','-o',wasm,src/'Preflight.mo'],check=True)
did=wasm.with_suffix('.did')
raw='\n'.join(s.rstrip() for s in did.read_text().splitlines())+'\n'
assert raw.count(' query')==3 and 'snapshot' in raw
save('preflight.did',raw.encode())
did.unlink()
wasm.with_suffix('.most').unlink()
spec=sha((src/'model.json').read_bytes())
assert spec in (src/'Frozen.mo').read_text()
manifest=dict(wasm=sha(wasm.read_bytes()),model=spec,audit=proof,decoder=json.loads((src/'model.json').read_bytes())['decoder'])
save('manifest.json',(json.dumps(manifest,sort_keys=True,separators=(',',':'))+'\n').encode())
print(manifest)
