"""Check actual initial outputs, including causal generation, on identical prompts."""
from data import *
rows=json.loads((out/'packets.json').read_bytes())
assert len(rows)==190
compile_encoder('original','build/42/model/build/p5/weights.o',True)
# A clean evaluation runs independently of the optimizer build.
compile_encoder('encode','build/42/model/build/p5/weights.o')
# The archive is already replayed by sgm/train.py --native --replay.
history=json.loads(sp.check_output(['node','sgm/packets.mjs']))
assert rows[:58]==[dict(text=r['text'],context=r['context']) for r in history]
reference=json.loads(Path('sgm/outputs.json').read_bytes())
old=[reference[r['id']] for r in history]
old+=extract('old','original',rows[58:])[:,579:586].astype(int).tolist()
x=extract('teacher','encode',rows)[:,579:588].astype(int).tolist()
h=json.loads(Path('sgm3/history.json').read_bytes())
r=json.loads(Path('sgm3/blind.json').read_bytes())
assert x[:58]==[h[z['id']] for z in history]
assert x[58:118]==[r[z['id']] for z in json.loads(Path('sgm3/cases.json').read_bytes())]
save('baseline.json',dict(active=old,previous=x))
print('Verified all 58 historical packets and 60 archived challenge predictions')
