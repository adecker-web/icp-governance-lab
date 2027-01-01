"""Optional assay on the original language reviewer. Execute via decoder.sh."""
from pathlib import Path
import json
import sys

import numpy as np

# Match specialist/transformer.hpp and specialist/pack.py. Only Q projections.
D = 576
row = D // 32 * 20
stride = 2 * D * 4 + (D + 2 * 192 + D + 2 * 1536) * row + D * 1536 // 32 * 20
blob = Path('build/p5/q4.bin').read_bytes()
assert 49152 * row + 30 * stride + D * 4 == len(blob)
rng = np.random.default_rng(107)
layers = []


def stats(matrix):
    s2 = np.linalg.eigvalsh(matrix @ matrix.T)[::-1]
    assert s2[-1] > -1e-7
    return dict(stableRank=round(float(s2.sum() / s2[0]), 2),
                rank90=int(np.searchsorted(np.cumsum(s2), .9 * s2.sum())) + 1)


for i in range(30):
    start = 49152 * row + stride * i + 2 * D * 4
    q = np.frombuffer(blob, dtype=[('scale', '<f4'), ('q', 'u1', (16,))],
                      count=D * D // 32, offset=start)
    codes = np.column_stack((q['q'] & 15, q['q'] >> 4)).astype(float) - 8
    matrix = (q['scale'][:, None] * codes).reshape(D, D)
    assert np.isfinite(matrix).all()
    shuffled = rng.permutation(matrix.ravel()).reshape(D, D)
    layers.append(dict(layer=i, actual=stats(matrix), shuffled=stats(shuffled)))

# Rows are in integer units of 1e-7, including the bias. Subtract a shared
# reference row before converting to float32. Verify pairwise differences
# exactly, then reproduce the production order of additions on captured states.
W = np.loadtxt('specialist/adapter.csv', dtype=np.int64, delimiter=',')
Y = np.loadtxt('cases.tsv', dtype=int, usecols=(0, 1, 2))
X = np.fromfile('hidden.f32', dtype='<f4').reshape(98, 3, 582)
assert W.shape == (15, 577) and Y.shape == (98, 3)
assert np.isfinite(X).all()


def replay(w, f):
    z = np.tile(w[:, -1].astype('f'), (len(X), 1))
    for d in range(D):
        z += X[:, f, d, None] * w[:, d].astype('f')
    z += np.float32(.08) * X[:, f, D:D+len(w)]
    gap = (np.sort(z)[:, -1] - np.sort(z)[:, -2]) * np.float32(20)
    return z.argmax(axis=1), gap.clip(0, 255).astype(int)


trials = []
for cap in [None, 1, 2, 3, 4, 5]:
    choices, margins = [], []
    for f, A in enumerate(np.split(W, [6, 12])):
        before, gaps = replay(A / 1e7, f)
        assert np.array_equal(before, Y[:, f])
        B = A - A[-1]
        assert np.array_equal(A[:, None] - A, B[:, None] - B)
        weights = B / 1e7
        if cap is not None and cap < len(B) - 1:
            u, s, vt = np.linalg.svd(weights[:-1], full_matrices=False)
            weights[:-1] = (u[:, :cap] * s[:cap]) @ vt[:cap]
        after, new_gaps = replay(weights, f)
        choices.append(after != before)
        margins.append(new_gaps != gaps)
    changed = np.array(choices).any(axis=0)
    trials.append(dict(rankCap=cap, changedFit=int(changed[:85].sum()),
                       changedVariations=int(changed[85:].sum()),
                       changedGaps=int(np.sum(margins))))
# A first divergent field suffices to establish a different output sequence.
# Gap counts after divergence refer to the original prefix only.
assert trials[0]['changedFit'] == trials[0]['changedVariations'] == 0
summary = dict(layers=layers, original=int(W.size), relative=12*577,
               fit=85, variations=13, tests=trials)
Path(sys.argv[1]).write_text(json.dumps(summary, separators=(',', ':')) + '\n')
print(trials)
for key in ('actual', 'shuffled'):
    ranks = [v[key]['rank90'] for v in layers]
    print(key, min(ranks), max(ranks))
