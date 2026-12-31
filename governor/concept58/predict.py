"""Fixed arms, including Phase 57 with precisely the same input phrases."""
from base64 import b64decode
from pathlib import Path
import json,runpy
from encode import f,inputs,source,out,src
import numpy as np
b=runpy.run_path('concept58/build.py')
manifest=json.loads((src/'manifest.json').read_bytes())
assert f.sha((out/'center.bin').read_bytes())==manifest['center']
assert f.sha((src/'expressions.json').read_bytes())==manifest['expressions']
seq=inputs('held')
blob=(out/'held.bin').read_bytes()
assert len(seq)*18268==len(blob)
v=np.frombuffer(blob,dtype='<f4').reshape(-1,4567)
old=json.loads(Path('scope57/ranks.json').read_bytes())['arms']['native']
baseline={}
for i,(s,t) in enumerate(seq):
    assert v[i,0].view('<i4')==t
    scores=v[i,3409:3415]
    rank=sorted(range(4,6) if t else range(4),key=lambda k:-scores[k])
    if s in old:assert old[s]==rank
    baseline[s]=rank
arms={'previous':baseline}
for k,h in manifest['arms'].items():
    weights=(out/(k+'.bin')).read_bytes()
    if k=='native':weights=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert f.sha(weights)==h
    arms[k]={s:rank for (s,_),rank in zip(seq,b['classify'](k,weights,blob),strict=True)}
print('Held rankings',b['save']('ranks.json',dict(arms=arms,model=manifest['model'],features=f.sha(blob))))
