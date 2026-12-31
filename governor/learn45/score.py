"""Open the two reserved sets only after the complete ranking log was published."""
import json
from cases import batch, src, out, require, sha, save
from model import arms, run, inputs, unpack, lab_pin
from verify import certify

FROZEN = 'e3e17778b90715fa9cbfd45086723fa7f3e43b334344492a0808684cd81abbca'


def sealed(name, digest):
    raw = (src/name).read_bytes()
    require(sha(raw) == digest, 'Changed ' + name)
    return json.loads(raw)


def metric(pred, answers):
    require(len(pred) == len(answers) and all(len(a)==len(b) for a,b in zip(pred, answers)), 'Truncated test')
    steps = [(a, b) for t, u in zip(pred, answers) for a, b in zip(t, u)]
    return dict(exact=sum(t == u for t, u in zip(pred, answers)), right=sum(a == b for a,b in steps),
                falsePay=sum(a == 0 and b != 0 for a,b in steps), falseHold=sum(a != 0 and b == 0 for a,b in steps),
                wrongReason=sum(a != b and a*b != 0 for a,b in steps))


def score():
    data = sealed('frozen.json', FROZEN)
    require((out/'frozen.json').read_bytes() == (src/'frozen.json').read_bytes(), 'Retrain before scoring')
    for f, pin in data['source'].items():
        require(sha((src/f).read_bytes()) == pin, 'Changed process ' + f)
    require(data['lab'] == lab_pin, 'Unknown Training Lab')
    lab = inputs(src/'lab.json')
    stages = sealed('teaching.json', data['teaching'])
    weights = sealed('weights.json', data['weights'])['checkpoints']
    histories = data['histories']
    require(histories == batch(6)+batch(8), 'Changed test split')
    preds = data['predictions']
    require(len(stages) == len(preds) == len(weights) == 4, 'Missing checkpoint')
    for r, w in enumerate(weights):
        for arm in arms:
            matrix = unpack(w[arm])
            require([run(h, lab, arm, matrix)[0] for h in histories] == preds[r][arm],
                    'Prediction mismatch')
    answers, audits = [], []
    for n, start in [(6,0), (8,48)]:
        guesses = [[p[a][i] for p in preds for a in arms] for i in range(start, start+48)]
        expected, audit = certify('Held'+str(n), histories[start:start+48], guesses)
        answers.extend(expected)
        audits.append(audit)
    metrics = [{a:metric(p[a], answers) for a in arms} for p in preds]
    for r, numbers in enumerate(metrics):
        print('After round', r, numbers, flush=True)
    print('Evidence', save('result.json', dict(frozen=FROZEN, audits=audits, answers=answers, metrics=metrics)))


if __name__ == '__main__':
    score()
