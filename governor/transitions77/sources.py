"""Verify the upstream records used to interpret transitions and payloads."""
import json,pathlib,hashlib,subprocess,concurrent.futures
src=json.loads(pathlib.Path('transitions77/sources.json').read_text())
pin=src['files']
pin['rs/nns/governance/canister/governance.did']='9a12276d0a2bf217f3fa23015a1e6299b617913e'
def get(p):
 f=pathlib.Path('build/76/ic')/p
 if not f.is_file():
  f.parent.mkdir(exist_ok=True,parents=True)
  f.write_bytes(subprocess.check_output(['curl','-fsSL','--retry','3','--max-time','60','https://raw.githubusercontent.com/dfinity/ic/'+src['revision']+'/'+p]))
 b=f.read_bytes()
 assert pin[p]==hashlib.sha1(f'blob {len(b)}'.encode()+bytes(1)+b).hexdigest(),p
with concurrent.futures.ThreadPoolExecutor(4) as workers:list(workers.map(get,pin))
print('Verified',len(pin),'upstream implementation and schema files',src['revision'])
