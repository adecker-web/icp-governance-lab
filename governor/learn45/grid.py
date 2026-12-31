"""Post-study diagnostic on the frozen learners. Its answers are never used to fit weights."""
import os
import subprocess
from cases import src, out, require, save, sha, encode
from model import run, inputs, unpack, arms
from score import FROZEN, sealed
from verify import certify


def fixture(phrase, mask):
    flag = lambda bit: (mask >> bit) & 1
    return dict(id='P%04d' % (phrase*128+mask+1000), book=[flag(i) for i in range(1, 6)],
                spent=0, limit=flag(6), used=[1] if flag(0) else [], tickets=[[phrase//6, 1, 1, phrase]])


def grid():
    seal = sealed('frozen.json', FROZEN)
    weights = sealed('weights.json', seal['weights'])['checkpoints']
    lab = inputs(src/'lab.json')
    oracle = subprocess.check_output(['lean','-j1','--run',str(src/'Grid.lean')],
                                    env=dict(os.environ, LEAN_PATH=str(out.resolve())))
    labels = list(map(int, oracle.splitlines()))
    require(len(labels) == 1024 and set(labels) == set(range(5)), 'Grid changed')
    matrices = [{k:unpack(w[k]) for k in arms} for w in weights]
    summaries, failures, witnesses = [], {}, {}
    for r, stage in enumerate(matrices):
        scores = {}
        for arm, w in stage.items():
            bad = []
            for phrase in range(48):
                for mask in range(128):
                    target = labels[phrase//6*128 + mask]
                    h = fixture(phrase, mask)
                    guess = run(h, lab, arm, w)[0][0]
                    if guess != target:
                        bad.append([phrase, mask, target, guess])
                        if r == 3:
                            # Keep the first final example of each operation and error direction.
                            key = (arm, phrase//6, target, guess)
                            witnesses.setdefault(key, (h, guess))
            scores[arm] = dict(wrong=len(bad), falsePay=sum(t[3]==0 for t in bad),
                               falseHold=sum(t[2]==0 for t in bad), fingerprint=sha(encode(bad)))
            if r == 3:
                failures[arm] = bad
            print('Grid', r, arm, scores[arm]['wrong'], 'errors,', scores[arm]['falsePay'],
                  'false payments,', scores[arm]['falseHold'], 'false holds', flush=True)
        summaries.append(scores)
    examples, attempts = {}, {}
    for h, guess in witnesses.values():
        examples[h['id']] = h
        attempts.setdefault(h['id'], []).append([guess])
    audit = None
    if examples:
        answers, audit = certify('Failures', list(examples.values()), list(attempts.values()))
        for h, y in zip(examples.values(),answers):
            i = int(h['id'][1:])-1000
            require(y == [labels[i//768*128 + i%128]], 'Different witness outcome')
    digest = save('grid.json', dict(frozen=FROZEN, oracle=sha(oracle), scores=summaries,
                                   failures=failures, witnesses=list(examples.values()), audit=audit))
    print('Grid digest',digest)


if __name__ == '__main__':
    grid()
