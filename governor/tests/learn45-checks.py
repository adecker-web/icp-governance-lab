"""Run after a full verified training cycle. Everything here is disposable."""
import json
import sys
sys.path.insert(0, 'learn45')
from cases import batch, out, src, require
from model import inputs, Learner
from verify import emit, check_file, reference
from train import distinct


def reject(action, msg):
    try:
        action()
    except ValueError as e:
        require(msg in str(e), str(e))
        return
    raise RuntimeError('Negative control accepted')


h = batch(3)[0]
answer = reference(h)
bad = [(answer[0]+1)%5, *answer[1:]]
code = emit([h], [[]], [bad])[0]
path = out / 'Control.lean'
path.write_bytes(code)
reject(lambda: check_file(path, 'Control'), 'Lean rejected Control')
require('error:' in (out/'Control.log').read_text(), 'No Lean error')
reject(lambda: distinct([h, dict(h, id='copy')]), 'Repeated ledger scenario')
lab = inputs(src / 'lab.json')
m = Learner('recursive', lab)
for held in (batch(6)[0], batch(8)[0], dict(h, tickets=[[*t[:3], 6*t[0]+4] for t in h['tickets']])):
    reject(lambda: m.train([held], [reference(held)], None), 'Held-out')
require(not m.memory and not m.errors and not m.w.any(), 'Rejected history modified the model')
corrupt = out / 'changed.json'
obj = json.loads((src/'lab.json').read_bytes())
obj['votes'][0] = '0'*128
corrupt.write_text(json.dumps(obj))
reject(lambda: inputs(corrupt), 'Unexpected Training Lab record')
print('Rejected an incorrect trace, a duplicate scenario, evaluation inputs and corrupted Lab votes')
