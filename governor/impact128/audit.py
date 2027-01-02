"""Reconstruct each alternate amount using individual days and Python integer division."""
from pathlib import Path
import json

def read(p):
    return json.loads(Path(p+'.json').read_bytes())
pay=read('impact128/payments')
months=read('effects116/records')['months'][-6:]
results=read('impact128/results')
by_month={m['month']:m for m in pay['months']}
assert len(by_month)==6
for i,m in enumerate(months,7):
    observed=by_month[i]
    for key in ('digest','t','first','last','days'):
        assert m[key]==observed[key]
    rate=max(m['x'],m['floor'])
    assert observed['rate']==rate
    assert len(m['rows'])==observed['mints']
    assert sum(r[2] for r in m['rows'])==observed['sum']
    assert sum(r[8] for r in m['rows'])==observed['inside']
    assert sum(r[5] for r in m['rows'])==observed['affected']
    assert sum(r[7] for r in m['rows'])==observed['overlap']
    for r in m['rows']:
        assert r[2]==r[3]*10**8//rate<=m['cap']
changes=[]
observations=set()
for item in pay['details']:
    h,month,direction=item['height'],item['month'],item['sign']
    m=months[month-7]
    row,=[r for r in m['rows'] if r[0]==h]
    base=row[3]
    lo=hi=base
    for stamp,y in item['entries']:
        assert (direction,stamp) not in observations
        observations.add((direction,stamp))
        if direction>0:
            lo+=2*y-y
            hi+=2*y+1-y
        else:
            lo+=y//2-y
            hi+=y//2-y
    amt=lambda x:x*10**8//max(m['floor'],m['x'])
    assert 0<=amt(lo)<=amt(hi)<=m['cap']
    changes.append([amt(lo)-row[2],amt(hi)-row[2]])
assert observations=={(d,t) for d in [-1,1] for t in range(1785542400,1793491200,86400)}
assert changes==[r[9:] for r in results['tests']]
assert list(map(sum,zip(*changes)))==results['summary'][6][3:]
assert pay['lead']==by_month[8]['t']-pay['correction']>0
print('All 615 payouts and both bounds on 184 changed provider-days agree',list(map(sum,zip(*changes))))
