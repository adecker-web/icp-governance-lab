"""Replay all frozen models, including the exact bytes obtained from the Lab."""
from pathlib import Path
from base64 import b64decode
import json,runpy
from extract import rows,src,out,f
b=runpy.run_path('intent56/build.py')
manifest=json.loads((src/'manifest.json').read_bytes())
assert f.sha((src/'lexicon.json').read_bytes())==manifest['lexicon']
assert f.sha((out/'mean.bin').read_bytes())==manifest['mean']
held=(out/'held.bin').read_bytes()
keys=[s for split in rows()[2:] for s in sorted(split)]
assert len(held)==10564*len(keys)==10564*96
arms={}
for name,expected in manifest['arms'].items():
    m=(out/(name+'.bin')).read_bytes()
    if name=='native':
        m=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert f.sha(m)==expected
    arms[name]=dict(zip(keys,b['classify'](name,m,held),strict=True))
print('Frozen predictions',b['save']('predictions.json',dict(arms=arms,features=f.sha(held),
      prior=json.loads((out/'votes.json').read_bytes()),checkpoint=manifest['model'])))
