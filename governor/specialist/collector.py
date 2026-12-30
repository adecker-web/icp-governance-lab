from pathlib import Path as P
import os,re,json,subprocess
cid=os.getenv('LANGUAGE_ID') or json.loads(P('deploy/language/.icp/data/mappings/ic.ids.json').read_text())['governance-language']
assert re.fullmatch('[a-z0-9-]+',cid)
d=P('build/p5')
d.mkdir(exist_ok=True,parents=True)
subprocess.run(['python3','specialist/cases.py'],check=True)
for name in ['src/Policy.mo','src/Motions.mo','specialist/Checks.mo','specialist/Collector.mo']:
    (d/P(name).name).write_text(P(name).read_text().replace('__LANGUAGE_ID__',cid).replace('../src/Policy','Policy'))
subprocess.run(['moc','--package','core',os.environ['CORE'],'--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/specialist.wasm',str(d/'Collector.mo')],check=True)
