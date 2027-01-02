"""Independent integer replay from the public evidence projection."""
import json
from pathlib import Path
from fractions import Fraction as F
from statistics import median
from math import floor, ceil
from datetime import datetime, timezone
from hashlib import sha256

base = Path('evidence115')
raw = (base/'records.json').read_bytes()
r = json.loads(raw)
cases = {f['id']: f for f in r['filings']}
renew = cases[144944]
providers = renew['providers']
months = r['months']
prior = [m for m in months if m['t'] + 600 < renew['at']]
assert len(prior) == 11 and len(providers) == 9
assert len({v[2] for m in months for v in m['matches']}) == 108
for i, m in enumerate(months):
    assert datetime.fromtimestamp(m['t'], timezone.utc).strftime('%Y-%m') == f'2026-{i+1:02d}'
    for p, (short, value, block, stamp) in zip(providers, m['matches'], strict=True):
        assert short == p['id'][:5] and int(value) > 0 and block > 0 and 0 <= stamp-m['t'] < 600
# Enumerate every compatible type1.1 rate path for this particular set of countries.
rates = dict(r['table']['rates'])
assert r['table']['stamp'] < renew['at']
def band(p):
    values = []
    for loc in p['places']:
        values.append(rates[loc] if loc in rates else rates[loc.split(',')[0]])
        values.extend(v for k, v in rates.items() if k.startswith(loc+','))
    assert p['nodes'] * 14 == p['slots'] * 12
    return tuple(f(values) * p['nodes'] * renew['months'] for f in [min, max])
lo, hi = map(sum, zip(*(band(p) for p in providers)))
nodes = sum(p['nodes'] for p in providers) * renew['months']
def quote(m):
    return max(m['x'], m['floor'])
q = quote(prior[-1])
e8 = 10**8
plan = [nodes, lo, hi, floor(F(lo*e8, q)), ceil(F(hi*e8, q))]
def proxy(m):
    return sum(floor(F(int(v[1])*quote(m)*renew['months']*p['nodes'], e8*p['slots']))
               for p, v in zip(providers, m['matches']))
value = median(map(proxy, prior[-3:]))
roster = r['sns']['rows']
study = cases[141307]['at']
scope = [len(roster), sum(bool(s and s <= study) for _, s, _, _ in roster),
         sum(bool(e and e <= study and state == 3) for _, _, e, state in roster),
         sum(state is None for *_, state in roster)]
d = r['sns']['terms']
assert cases[143662]['at'] < d['start'] and cases[143662]['link'] == d['link'] == 143605
assert d['direct'] == d['paid'] + d['fees'] == d['gross'] == d['total'] - d['fund']
assert d['buyers'] == d['success'] == 42
end, = [t for swap, start, t, state in roster if swap == d['swap'] and start == d['start'] and state == 3]
terms = [d[x] for x in ('buyers', 'gross', 'fees', 'paid', 'max', 'start')] + [end]
y = [[int(v[1]) for v in m['matches']] for m in months]
totals = list(map(sum, y))
loss = [0]*4
rows = []
for t in range(3, len(months)):
    history = months[t-3:t]
    chosen = loss.index(min(loss[:3]))
    divider = max(history[-1]['floor'], median(m['x'] for m in history))
    predictions = [y[t-1], [sum(g)//3 for g in zip(*y[t-3:t])],
                   [median(int(m['matches'][j][1])*quote(m) for m in history)//divider for j in range(9)]]
    predictions.append(predictions[chosen])
    error = [sum(abs(a-b) for a, b in zip(y[t], pred)) for pred in predictions]
    loss = [a+b for a, b in zip(loss, error)]
    rows.append([totals[t], *map(sum, predictions), *error, chosen])
comparison = [value, prior[-1]['x'], prior[-1]['floor'], len(prior), 108, sum(totals)]
expected = [scope, terms, plan, comparison, loss, totals, *rows]
wire = 'SSGI115 ' + sha256(raw).hexdigest() + '\n' + ''.join(','.join(map(str, r))+'\n' for r in expected)
assert wire == Path('build/115/expected.txt').read_text()
assert sha256(wire.encode()).hexdigest() == json.loads((base/'manifest.json').read_text())['checkpoint']
print('All rows reproduced. Provider MAE in ICP, carry / mean / XDR / adaptive')
for period, sample in [('Apr–Nov', rows[:-1]), ('Dec', rows[-1:]), ('Apr–Dec', rows)]:
    print(period, [round(sum(r[i] for r in sample)/e8/len(sample)/9, 2) for i in range(5, 9)])
