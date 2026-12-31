"""Exploratory checks after the primary test. No edits, selection or training."""
import json
from agent import Policy, Decoder, unpack
from evolve import ARMS, fingerprint
from world import Bank, SRC, check, balanced, write, raw, digest
from verify import LeanOracle, confirm

seal = json.loads((SRC/'frozen.json').read_bytes())
check(seal['source']==fingerprint(),'Sealed code differs')
data = json.loads((SRC/'study.json').read_bytes())
decoder = Decoder('test')
check(decoder.pin==data['lab'],'Unexpected features')
models = {}
for name in ARMS:
    items = json.loads((SRC/(name+'.json')).read_bytes())
    p = items[-1]
    check(digest(raw(p))==seal['runs'][name]['rounds'][-1]['pin'],'Unexpected checkpoint')
    models[name] = Policy(p['code'],unpack(p['weights']))
p = items[0]
check(digest(raw(p))==seal['seed'],'Wrong seed')
models['seed'] = Policy(p['code'],unpack(p['weights']))
rows = data['rows']
full = models['hybrid']
bank = Bank(rows)
ref = full.rank(decoder,bank)
check(bank.score(ref)==(data['steps'][-1]['caught'],data['steps'][-1]['reports']),'Outcome mismatch')
groups = []
for k in range(8):
    b = Bank([r for r in rows if r[0]//6==k])
    groups.append([int(b.blocked.sum())]+[b.score(models[n].rank(decoder,b))[0]
                  for n in ['seed','hybrid','no_history']])

# Set only the centered advisory features to zero at inference. The model
# still contains what it learned from the Lab, so this is not a retraining.
muted = Decoder('test')
muted.x[:,576:] = 0
order = full.rank(muted,bank)
neutral = dict(changed=int((ref!=order).any(axis=1).sum()),score=bank.score(order))
print('Primary groups',groups,'Neutral advisory inputs',neutral,flush=True)

# Keep wording, policy weights, test size and noise mix fixed. Resample
# dossiers and noisy warnings only. This does not measure language transfer.
more = []
with LeanOracle() as oracle:
    for sample in range(49180,49196):
        cases = balanced(sample,range(48),1536,True)
        oracle.verify(cases)
        b = Bank(cases)
        scores = {}
        for label,policy in models.items():
            order = policy.rank(decoder,b)
            scores[label] = b.score(order)
            check(confirm(cases,order,scores[label])==0,'Unsound completion')
        more.append(dict(seed=sample,blocked=int(b.blocked.sum()),scores=scores,
                         stream=digest(raw(cases))))
totals = {k:sum(row['scores'][k][0] for row in more) for k in models}
blocked = sum(row['blocked'] for row in more)
print('Extra cases',oracle.count,'blocked',blocked,totals)
write('diagnostic.json',dict(primary=groups,neutral=neutral,rows=more,blocked=blocked,totals=totals))
