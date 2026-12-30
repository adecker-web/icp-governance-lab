import json,os,pathlib,re,subprocess
P=pathlib.Path
model=os.getenv('MODEL_ID') or json.loads(P('deploy/router/.icp/data/mappings/ic.ids.json').read_text())['governance-router']
assert re.fullmatch(r'[a-z0-9-]+',model)
path=P('build/observer'); path.mkdir(exist_ok=True,parents=True)
for file in ['Observer.mo','Policy.mo','Motions.mo','Trial.mo']:
 (path/file).write_text((P('src')/file).read_text().replace('__MODEL_ID__',model))
subprocess.run(['moc','--package','core',os.environ['CORE'],'--idl','--stable-types','--public-metadata','candid:service','--release','-o','build/observer.wasm',str(path/'Observer.mo')],check=True)
