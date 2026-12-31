"""Integer learners. Prediction uses only tickets, features and each learner's own running book."""
import base64
import json
import numpy as np
from cases import require, sha, texts

arms = ['proof', 'recursive', 'structured']
dim = 8 + 8*8 + 512
margin = 32768
lab_pin = '355b9893cf67ec0a0dfade5d1eae98462850c440a45be435f142701ad7c801af'


def inputs(path):
    raw = path.read_bytes()
    require(sha(raw) == lab_pin, 'Unexpected Training Lab record')
    obj = json.loads(raw)
    require(obj['texts'] == texts and len(obj['votes']) == 48, 'Unrecognized prompts')
    b = np.frombuffer(bytes.fromhex(''.join(obj['votes'])), dtype='u1').reshape(48, 64)
    return 6 * np.unpackbits(b, axis=1, bitorder='little').astype('int64') - 3


def empty():
    return np.zeros((5, dim), dtype='int64')


def pack(weights):
    require(weights.shape == (5, dim) and np.abs(weights).max() < 2**31, 'Weight overflow')
    return base64.b64encode(weights.astype('<i4').tobytes()).decode('ascii')


def unpack(data):
    return np.frombuffer(base64.b64decode(data, validate=True), dtype='<i4').reshape(5, dim).astype('int64')


def stream(h, lab, structured=False):
    """Feed a prediction (or a certified teaching step) back into the next feature vector."""
    available = h['book'][:] + [h['limit']-h['spent']]
    used = set(h['used'])
    for op, tid, amount, phrase in h['tickets']:
        require(0 <= op < 8 and phrase//6 == op and tid >= 0 and amount > 0, 'Bad ticket')
        f = np.zeros(dim, dtype='int64')
        signs = [1, 1 if tid in used else -1] + [1 if balance >= amount else -1 for balance in available]
        f[:8] = np.array(signs) * [16, 64, 16, 16, 16, 16, 16, 16]
        f[8+8*op:16+8*op] = np.array(signs) * [128, 64, 64, 64, 64, 64, 64, 64]
        if not structured:
            f[72:] = lab[phrase]
        decision = yield f
        if decision == 0:
            used.add(tid)
            if op < 5:
                available[op] -= amount
            if op == 4:
                available[5] -= amount


def run(h, lab, arm, weights, teaching=None):
    state = stream(h, lab, arm == 'structured')
    features, guesses = [], []
    previous = None
    for index in range(len(h['tickets'])):
        x = state.send(previous)
        features.append(x)
        previous = int((weights @ x).argmax()) if teaching is None else teaching[index]
        guesses.append(previous)
    return guesses, features


def first_wrong(truth, guess):
    require(len(truth) == len(guess), 'Truncated prediction')
    return next((i for i, (y, z) in enumerate(zip(truth, guess)) if y != z), None)


class Learner:
    def __init__(self, arm, lab):
        require(arm in arms, 'Missing learner')
        self.arm, self.lab = arm, lab
        self.w = empty()
        self.memory = []
        self.errors = []

    def predict(self, histories):
        return [run(h, self.lab, self.arm, self.w)[0] for h in histories]

    def train(self, histories, answers, before):
        require(len(histories) == len(answers), 'Missing proofs')
        new_errors = []
        for j, (h, ys) in enumerate(zip(histories, answers)):
            n = len(h['tickets'])
            require(n <= 5 and all(t[3]%6 < 3 for t in h['tickets']), 'Held-out data cannot train')
            require(n == len(ys), 'Missing outcome')
            _, features = run(h, self.lab, self.arm, None, teaching=ys)
            self.memory.extend(zip(features, ys))
            if before is None or self.arm == 'proof':
                continue
            guess = before[j]
            i = first_wrong(ys, guess)
            if i is not None:
                # Only this error has the same causal prefix as the proof.
                self.errors.append((features[i], ys[i], guess[i]))
                new_errors.append([h['id'], i, guess[i], ys[i]])
        counts = [0, 0]
        # Average the six end-of-pass integer weights to temper order effects.
        total = empty()
        for _ in range(6):
            for x, good in self.memory:
                scores = self.w @ x
                bad = max((z for z in range(5) if z != good), key=scores.__getitem__)
                if scores[good] - scores[bad] < margin:
                    self.w[good] += x
                    self.w[bad] -= x
                    counts[0] += 1
            for x, good, rejected in self.errors:
                if (self.w[good] - self.w[rejected]) @ x < 2*margin:
                    self.w[good] += x
                    self.w[rejected] -= x
                    counts[1] += 1
            total += self.w
        self.w = np.sign(total) * ((np.abs(total)+3)//6)
        return dict(newErrors=new_errors, examples=len(self.memory), retained=len(self.errors),
                    visits=6*len(self.memory), extra=6*len(self.errors), updates=counts, weights=pack(self.w))
