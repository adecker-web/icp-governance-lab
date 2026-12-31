"""Fit four checkpoints. The held-out ledger is never executed here."""
from cases import batch, save, out, texts, encode, sha, sizes, require, src
from verify import prepare, seeds, certify
from model import arms, dim, inputs, Learner, lab_pin


def distinct(histories):
    seen = set()
    for h in histories:
        # Wording, IDs assigned to rows and tags are not distinct economic inputs.
        raw = encode([h['book'], h['spent'], h['limit'], h['used'], [t[:3] for t in h['tickets']]])
        require(raw not in seen, 'Repeated ledger scenario')
        seen.add(raw)


def fit():
    lab = inputs(out / 'lab.json')
    learners = {arm: Learner(arm, lab) for arm in arms}
    weights, stages = [], []
    teach = [seeds()] + [batch(n) for n in sizes[:3]]
    holdout = batch(6) + batch(8)
    distinct([h for group in teach for h in group] + holdout)
    require(len(holdout) == 96 and all(t[3] % 6 >= 3 for h in holdout for t in h['tickets']),
            'Wording split violated')
    for r, rows in enumerate(teach):
        name = 'Round' + str(r) if r else 'Seed'
        before = {a: m.predict(rows) for a, m in learners.items()} if r else {}
        # Capture predictions before the proof gate ever derives outcomes.
        plans = [[x[i] for x in before.values()] for i in range(len(rows))]
        snapshot = encode(plans)
        answers, audit = certify(name, rows, plans)
        require(snapshot == encode(plans), 'Proposal changed')
        details = {}
        packed = {}
        for arm, learner in learners.items():
            info = learner.train(rows, answers, before.get(arm))
            packed[arm] = info.pop('weights')
            details[arm] = info
        if not r:
            require(packed['proof'] == packed['recursive'], 'Initialization mismatch')
        weights.append(packed)
        stages.append(dict(name=name, audit=audit, rows=rows, answers=answers, before=before, details=details))
        print(name, 'first errors retained', details['recursive']['retained'],
              'targeted updates', details['recursive']['updates'][1], flush=True)
    w = save('weights.json', dict(shape=[5, dim], format='int32-le', checkpoints=weights))
    tr = save('teaching.json', stages)
    # Make every held-out prediction from the original snapshot of each round.
    from model import unpack, run
    results = []
    for checkpoint in weights:
        item = {}
        for arm, data in checkpoint.items():
            matrix = unpack(data)
            item[arm] = [run(h, lab, arm, matrix)[0] for h in holdout]
        results.append(item)
    files = ['Trace.lean', 'cases.py', 'features.py', 'lab.mjs', 'model.py', 'train.py', 'verify.py', 'PROTOCOL.md']
    seal = dict(source={f:sha((src/f).read_bytes()) for f in files}, lab=lab_pin, weights=w, teaching=tr,
                histories=holdout, predictions=results)
    print('Frozen predictions', save('frozen.json', seal), flush=True)


if __name__ == '__main__':
    prepare()
    fit()
