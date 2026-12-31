"""Rebuild frozen phrase rankings, without test answers in the prediction path."""
import json, runpy
from base64 import b64decode
from encode import inputs,src,out,f
b=runpy.run_path('scope57/build.py')
manifest=json.loads((src/'manifest.json').read_bytes())
assert f.sha((src/'phrases.json').read_bytes())==manifest['phrases']
keys=[s for s,t in inputs('held')]
data=(out/'held.bin').read_bytes()
assert len(data)==len(keys)*13636
arms={}
for k,h in manifest['arms'].items():
    weights=(out/(k+'.bin')).read_bytes()
    if k=='native':
        weights=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert f.sha(weights)==h
    arms[k]=dict(zip(keys,b['classify'](k,weights,data),strict=True))
print('Frozen ranks',b['save']('ranks.json',dict(model=manifest['model'],features=f.sha(data),arms=arms)))
