"""Independent integer audit of the geometry and the declared measurement budgets."""
import hashlib
import json
from itertools import combinations, permutations, product
from math import prod
from pathlib import Path
import subprocess as sp
import sys

sys.path.insert(0, 'learn45')
from verify import check_file

root = Path('discovery53')
out = Path('build/53')
out.mkdir(parents=True, exist_ok=True)


def rows(name):
    return [tuple(x) for x in json.loads((root / (name+'.json')).read_text())]


# Leibniz expansion, independent of the cofactor implementation in JS.
terms = [(p, (-1)**sum(p[i] > p[j] for i, j in combinations(range(4), 2)))
         for p in permutations(range(4))]


def det(m):
    return sum(sign * prod(row[j] for row, j in zip(m, p)) for p, sign in terms)


def dot(p, v):
    return sum(i*j for i, j in zip(p, v, strict=True))


def examine():
    probes = list(product((-1, 0, 1), repeat=4))
    original, extra = rows('design'), rows('extension')
    assert original == [(1,-1,1,1),(1,1,-1,1),(1,1,0,1),(1,1,1,-1),(1,-1,-1,-1),(0,1,-1,-1)]
    assert extra == [(1,0,1,-1),(1,-1,-1,0)]
    assert all(x in probes for x in original + extra)
    normalized = [p for p in probes if next((v for v in p if v), 0) == 1]
    valid = [p for p in normalized if all(det(t+(p,)) for t in combinations(original, 3))]
    assert len(normalized) == 40 and sorted(valid) == sorted(extra)
    six = [det(t) for t in combinations(original, 4)]
    eight = [det(t) for t in combinations(original+extra, 4)]
    assert len(six) == 15 and len(eight) == 70 and all(six) and all(eight)
    # The zero history is realizable. Intersect the sets of nonzero laws
    # that give these same three answers. Include order, repetition and zero.
    laws = sorted((c for c in product(range(-4, 5), repeat=4) if any(c)),
                  key=lambda c: max(map(abs, c)))
    assert len(laws) == 6560
    compatible = [sum(1 << i for i, v in enumerate(laws) if dot(p, v) == 0) for p in probes]
    n = 0
    hist = [0]*5
    digest = hashlib.sha256()
    for a, b, c in product(compatible, repeat=3):
        bits = a & b & c
        assert bits
        i = (bits & -bits).bit_length()-1
        digest.update(i.to_bytes(2, 'little'))
        hist[max(map(abs, laws[i]))] += 1
        n += 1
    assert n == sum(hist) == 81**3
    # Check the minimum response distance on the full difference box.
    distances = [9, 9]
    for v in product(range(-8, 9), repeat=4):
        if any(v):
            hits = [dot(q, v) != 0 for q in original+extra]
            for j, k in enumerate((6, 8)):
                distances[j] = min(distances[j], sum(hits[:k]))
    assert distances == [3, 5]
    return dict(prefixes=n, witnessRadius=hist, witnessDigest=digest.hexdigest(),
                determinants6=six, determinants8=eight, validExtensions=valid,
                differences=17**4-1, distances=distances)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    assert 'version 4.19.0,' in sp.check_output(['lean', '--version'], text=True)
    stats = examine()
    print('All ordered prefixes', stats['prefixes'], 'distances', stats['distances'], flush=True)
    proof = check_file(root/'Reports53.lean', 'Reports53')
    assert proof['declarations'] == 19
    stats['lean'] = proof
    body = json.dumps(stats, indent=2)+'\n'
    if (root/'bounds.json').exists():
        assert body == (root/'bounds.json').read_text()
    (out/'bounds.json').write_text(body)
    print('Checked both fault budgets', proof)
