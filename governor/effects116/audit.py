"""Reconstruct the certified rows using rational endpoint arithmetic."""
from fractions import Fraction as F
from hashlib import sha256
from pathlib import Path
from math import floor, ceil
from datetime import date, datetime, timezone
import json

source = Path('effects116')
b = (source/'records.json').read_bytes()
data = json.loads(b)
m = data['months']
pre, post = m[:6], m[6:]
motions = {p['id']:p for p in data['motions']}
assert all(v['t'] < motions[142681]['at'] for v in pre)
assert all(v['t'] > motions[142681]['executed'] for v in post)
assert [v['floor'] for v in m] == [10000]*6 + [20000]*6
rows = [r for v in m for r in v['rows']]
heads = {r[0] for r in rows}
assert len(heads) == len(rows) == 1239 and max(r[1] for r in rows) < 600
for v in m:
    a, z = (date.fromisoformat(v[k]) for k in ('first', 'last'))
    assert (z-a).days + 1 == v['days']
    assert (datetime.fromtimestamp(v['t'], timezone.utc).date()-z).days == 1

# Extremal restored daily values for even/odd adjusted integers.
# 2y is included. The right edge 2(y+1) is open.
def payout(v, x, cut):
    total = [0, 0]
    for block, delay, last, all_days, reduced, count, odd, overlap, present in v['rows']:
        assert 0 <= overlap <= count <= present <= v['days']
        assert floor(F(all_days*10**8, max(v['floor'], v['x']))) == last
        # Separate the 2k and 2k+1 days. Only the sum of k is needed.
        assert reduced >= odd and (reduced-odd)%2 == 0 and 0 <= odd <= count
        k = (reduced-odd)//2
        ratio = F(100-cut, 100)
        amounts = [all_days - reduced + int(4*ratio*k)]*2
        for parity, times in [(0, count-odd), (1, odd)]:
            amounts[0] += times*floor(2*parity*ratio)
            amounts[1] += times*(ceil(2*(parity+1)*ratio)-1)
        for j, amount in enumerate(amounts):
            total[j] += floor(F(amount*10**8, max(v['x'], x)))
    return total

def aggregate(ms, x, cut):
    return [sum(col) for col in zip(*(payout(v,x,cut) for v in ms))]
def paid(v):
    return sum(r[2] for r in v['rows'])

coverage = [sum(q['days'] for q in m),len(rows),sum(r[2]>0 for r in rows),
            sum(r[5] for r in rows),sum(r[7] for r in rows),
            *[sum(a) for a in zip(*(v['outside'] for v in m))]]
rates = [10000, 15000, 20000]
prior = [[x, aggregate(pre,x,0)[0], 6*payout(pre[-1],x,0)[0]] for x in rates]
paths = [[x,c,*aggregate(post,x,c)] for x in rates for c in (0,25,50)]
monitor = [[v['x'],paid(v),payout(v,10000,50)[0],*payout(v,20000,0),
            *payout(v,10000,0),*payout(v,15000,25)] for v in post]
actual = sum(map(paid,post))
assert paths[-1][2:] == [actual,actual]
scored = [abs(y-actual) for y in prior[-1][1:]]
doxa = motions[143662]
window, delay = (t-doxa['at'] for t in [data['swap'][1], doxa['decided']])
launch = [window,delay,int(delay < window),max(window-delay,0),max(delay-window,0)]
out = [coverage,*prior,*paths,*monitor,scored,launch]
wire = 'SSGI116 '+sha256(b).hexdigest()+'\n'+''.join(','.join(map(str,r))+'\n' for r in out)
assert wire == Path('build/116/expected.txt').read_text()
assert sha256(wire.encode()).hexdigest() == json.loads((source/'manifest.json').read_text())['checkpoint']
for q, label in [(paths[0],'Neither change'),(paths[4],'Midpoints'),(paths[-1],'Observed')]:
    print(label, [f'{z/10**8:,.8f}' for z in q[2:]], 'ICP')
print('Independent audit passed',coverage)
