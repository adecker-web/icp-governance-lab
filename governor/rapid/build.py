from pathlib import Path as P
import os,re,json,subprocess
cid=os.getenv('ANALYST_ID') or json.loads(P('deploy/analyst/.icp/data/mappings/ic.ids.json').read_text())['governance-analyst']
assert re.fullmatch('[a-z0-9-]+',cid)
d=P('build/7')
d.mkdir(exist_ok=True,parents=True)
for name in ['src/Policy.mo','src/Motions.mo','specialist/Checks.mo','rapid/Rules.mo','rapid/Journal.mo','rapid/Receipt.mo','rapid/Rapid.mo']:
    (d/P(name).name).write_text(P(name).read_text().replace('__ANALYST_ID__',cid).replace('../src/Policy','Policy').replace('../specialist/Checks','Checks'))
subprocess.run(['moc','--package','core',os.environ['CORE'],'--package','sha2',str(d/'sha2.tar.gz-dir/src'),
  '--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/rapid.wasm',str(d/'Rapid.mo')],check=True)
P('deploy/rapid/rapid.wasm').write_bytes(P('build/rapid.wasm').read_bytes())
