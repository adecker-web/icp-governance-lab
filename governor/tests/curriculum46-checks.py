"""Negative controls using the same verifier as training. No edits to the archive."""
import json
import sys
sys.path.insert(0,'curriculum46')
from certificate import instantiate
from design import src, out, full, require, materialize, reserve
from search import Space
from proofs import header, check_file, panel_proof, verify


def reject(action, msg):
    try:
        action()
    except ValueError as err:
        require(msg in str(err),str(err))
        return
    raise AssertionError('Admitted a negative control')


space = Space()
reject(lambda: space.filter(space.start,reserve(space.rules)[0],0),'reserved')
reject(lambda: space.filter(space.start,full,0),'Inconsistent')
f = json.loads((src/'frozen.json').read_text())
models = f['snapshots'][-1]['models']
reject(lambda: instantiate(models['random']),'No unique')
panel = materialize(full,'control')
for name,changed in [('WrongLabel',panel), ('MissingSeat',dict(panel,seats=panel['seats'][:6])),
                     ('CommonOwner',dict(panel,seats=[[a,0,c,y] for a,b,c,y in panel['seats']]))]:
    lines = header()+panel_proof('FalseCase',dict(panel=changed,x=full),int(name!='WrongLabel'))
    reject(lambda: verify(name,lines,['okFalseCase']),'Lean rejected '+name)
    require('is false' in (out.parent/'45'/(name+'.log')).read_text(),'Did not reject false panel')

# A four-vote shortcut cannot pass the general equivalence proof.
rule = list(models['adaptive']['rule'])
rule[5] = 4
path = out/'Weakened.lean'
path.write_bytes(instantiate(dict(remaining=1,rule=rule)))
reject(lambda:check_file(path,'Weakened'),'Lean rejected Weakened')
require('unsolved goals' in (out.parent/'45/Weakened.log').read_text(),'Unexpected rejection')
print('Negative controls passed for leakage, contradiction, ambiguity, false answers, missing seats, common ownership and weaker thresholds')
