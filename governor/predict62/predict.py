"""Compare all native margins with an independent JS implementation on the IC bytes."""
# Resolve the local scorer before the prior extractors extend the module path.
from build import logits
from encode import src,out,save,sha,sequence
from base64 import b64decode
import json,subprocess as sp
seq=sequence('fresh')
model=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
manifest=json.loads((src/'manifest.json').read_bytes())
assert model==(out/'native.bin').read_bytes() and sha(model)==manifest['model']
assert sha((src/'language.json').read_bytes())==manifest['language']
raw=(out/'fresh.bin').read_bytes()
assert len(raw)==len(seq)*5084==256*5084
save('margins.json',[[s,t,a.tolist()] for (s,t),a in zip(seq,logits(model,raw),strict=True)])
sp.run(['node',src/'predict.mjs'],check=True)
