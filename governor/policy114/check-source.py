"""Recheck quantitative terms against freshly queried motion text only."""
import json,re,hashlib
from pathlib import Path
rows=json.loads(Path('build/113/private.json').read_bytes())
keys=json.loads(Path('policy113/key.json').read_bytes())
for r in rows:
    k=next(k for k in keys if r['id']==k['id'])
    assert k['digest']==r['digest']
assert len(rows)==len(keys)==len({k['id'] for k in rows})
terms=next(r['text'] for r in rows if r['id']==144944)
providers=[int(q) for q in re.findall(r'\([a-z0-9]{5}\) (\d+)\b',terms)]
months=int(re.search(r'for (\d+) months',terms)[1])
assert len(providers)==9 and sum(providers)==288 and months==24
print('Gen1 proposal',sum(providers)*months,'rewarded node-months')
