"""Post-scoring sensitivity analysis. Never used for fitting, grading or publication."""
import json
from pathlib import Path
from replicate import score


def read(name):
    return json.loads(Path(name + '.json').read_bytes())


def inspect(train, x, answer):
    """Vary the initial context share only. Keep the error library and evidence fixed."""
    f, p, c, lo, hi, flags, n = x
    assert c < 5000 <= p and n and not (flags & 15)
    assert score(train, x) == answer
    (_, actual, mix, final, hold, _), (initial, used, mass, _, _) = answer
    assert not hold and mass
    neighbors = []
    for _, epoch, family, a, b, count, y in train:
        distance = abs(c-b) + abs((c-p)-(b-a)) + 1500*(family != f) + 100*min(10, abs(n-count))
        k = (1+2*epoch) * (max(0, 10000-distance)**2 // 4000000)
        if k:
            neighbors.append((k, a, b, 10000*y))
    assert len(neighbors) == used and sum(r[0] for r in neighbors) == mass

    def damp(value):
        return value*n//(n+2) * (10000-(hi-lo))//10000

    def blend(w):
        return ((10000-w)*p + w*c)//10000

    # A predicted 50.00% still counts as a start. Check the exact integer boundary.
    needed = 10000*(p-5000)//(p-c) + 1
    assert blend(needed) < 5000 <= blend(needed-1)
    assert damp(9999) < needed
    lowest, highest, below = 10000, 0, 0
    for share in range(10000):
        w = damp(share)
        raw = blend(w)
        assert raw >= 5000 and w <= damp(9999)
        residual = sum(k*(y-((10000-w)*a + w*b)//10000) for k, a, b, y in neighbors)
        delta = damp(min(2000, abs(residual)//(mass+100)))
        adjusted = min(10000, max(0, raw + (-delta if residual < 0 else delta)))
        if share == initial:
            assert (w, raw, adjusted) == (actual, mix, final)
        lowest, highest = min(lowest, adjusted), max(highest, adjusted)
        below += adjusted < 5000
    return dict(prior=p, context=c, weight=actual, maxWeight=damp(9999),
                neededBeforeCorrection=needed, minBlend=blend(damp(9999)),
                minFinal=lowest, maxFinal=highest, belowCutoff=below)


def main():
    if not __debug__:
        raise RuntimeError('Assertions required')
    data = read('calibrate95/input')
    locked = {r['id']: r for r in read('calibrate95/lock')['rows']}
    truth = {r['id']: r['active'] for r in read('adoption93/independent')['labels']}
    cases = []
    for r in data['fresh'] + data['replay']:
        if r['d'] < 0:
            continue
        i, x = r['id'], r['x']
        if (x[1] < 5000) != (x[2] < 5000):
            limits = inspect(data['train'], x, locked[i]['answer'])
            cases.append(dict(id=i, active=truth[i], **limits))
    assert len(cases) == 6 and sum(r['active'] for r in cases) == 1
    assert all(r['belowCutoff'] == 0 for r in cases)
    result = dict(postHoc=True, units='basis points', initialShares=[0, 9999],
                  tested=len(cases)*10000, cases=cases)
    dest = Path('build/95/thresholds.json')
    dest.parent.mkdir(exist_ok=True, parents=True)
    dest.write_text(json.dumps(result, indent=2) + '\n')
    print('Checked all 10,000 initial shares on each of six disagreements.')


if __name__ == '__main__':
    main()
