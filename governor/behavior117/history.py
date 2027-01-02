"""Project five public IC Dashboard series. Unavailable days stay missing."""
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
import sys, json, subprocess

start, end = 1767225600, 1798761600  # Midnight UTC, Jan 1 to Jan 1
base = 'https://ic-api.internetcomputer.org/api/v3/governance-metrics/'
names = ['total_locked_e8s','dissolved_neurons_e8s','total_staked_e8s',
         'total_maturity_e8s_equivalent','total_staked_maturity_e8s_equivalent']
root = Path('build/117')
root.mkdir(parents=True, exist_ok=True)
columns = []
for key in names:
    name = 'governance_'+key
    path = root/(name+'.json')
    if '--cache' not in sys.argv:
        url = f'{base}{name}?start={start}&end={end+86399}'
        path.write_bytes(subprocess.check_output(['curl','-fsSL','--retry','2',url]))
    dataset, = json.loads(path.read_bytes())[name]
    assert not dataset['metric']
    values = dataset['values']
    col = {t: Decimal(n) for t,n in values}
    assert len(col) == len(values) and start in col and end in col
    assert all(start<=t<=end and t%86400==0 and n>=0 and n.is_finite() for t,n in col.items())
    columns.append(col)

rows, missing = [], []
for t in range(start,end+1,86400):
    if not all(t in c for c in columns):
        missing.append([t,[names[i] for i,c in enumerate(columns) if t not in c]])
        continue
    raw = [c[t] for c in columns]
    # Dashboard values are approximate. Permit at most 0.000001 ICP of disagreement.
    assert abs(raw[0]+raw[1]-raw[2])<=100
    rows.append([t,*[int((n/10**6).to_integral_value(rounding=ROUND_HALF_UP)) for n in raw]])
out = dict(base=base,columns=names,unit='0.01 ICP or equivalent',missing=missing,rows=rows)
(root/'history.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(len(rows),'complete samples, gaps',missing)
if '--verify' in sys.argv:
    assert out == json.loads(Path('behavior117/history.json').read_text())
