"""Build two journal versions and a normal exported function library variant."""
from pathlib import Path
import hashlib,subprocess as sp,json,os
out=Path('build/67')
out.mkdir(exist_ok=True,parents=True)
assert sp.check_output(['zig','version'],text=True).strip()=='0.14.1'
keys={'one':1,'two':2,'library':2}
# Four fixed exports (memory and three entry points). All additional symbols are ordinary Wasm functions.
(out/'library.inc').write_text(''.join(f'API("entry_{i}") u32 item_{i}(){{return {i};}}\n' for i in range(2044)))
pins={}
for name,version in keys.items():
    dst=out/(name+'.wasm')
    sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
        '-fno-builtin','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory','-Wl,--strip-all',
        '-Wl,-z,stack-size=65536','-Ibuild/67',f'-DVERSION={version}',*(['-DLIBRARY'] if name=='library' else []),
        '-o',dst,'rehearse67/journal.cpp'],check=True)
    pins[name]=hashlib.sha256(dst.read_bytes()).hexdigest()
args=['moc','--package','core',os.environ['CORE'],'--package','sha2','build/7/sha2.tar.gz-dir/src']
dst=out/'impact.wasm'
sp.run(args+['--public-metadata','candid:service','--release','-o',dst,'impact65/Impact.mo'],check=True)
pins['impact']=hashlib.sha256(dst.read_bytes()).hexdigest()
assert pins['impact']==json.loads(Path('impact65/manifest.json').read_bytes())['wasm']
p=Path('rehearse67/fixtures.json')
text=json.dumps(pins,sort_keys=True,separators=(',',':'))+'\n'
if p.exists():assert p.read_text()==text
(out/'fixtures.json').write_text(text)
print(text.strip())
