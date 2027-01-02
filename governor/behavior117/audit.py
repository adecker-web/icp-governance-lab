"""Independent rational replay of both the scenario and the empirical summaries."""
from fractions import Fraction as F
from pathlib import Path
from math import ceil
from hashlib import sha256
import json

src = Path('behavior117')
def load(name):
    return json.loads((src/(name+'.json')).read_bytes())
lock, panel, h, result = map(load, ('lock','panel','history','results'))
prev = json.loads(Path('economics/results.json').read_text())
for key in ['panel','history','latest']:
    assert sha256(json.dumps(load(key),separators=(',',':')).encode()).hexdigest()==lock[key]
def nearest(x):
    return (1 if x>=0 else -1)*int(abs(x)+F(1,2))
def simulate(i, a, y):
    keep, end = [x[y] for x in prev['rows'][i][:2]]
    assert lock['paths'][i][y]==[keep[0],end[0],end[4],end[5],end[8],end[10]]
    initial = keep[0]-end[0]
    early, replaced, premium, burn, offer = [F(x,10000) for x in a[1:]]
    pay = early*end[4]
    extra = end[5]*replaced*premium
    lost = end[8]*burn
    left = initial-extra-lost
    margin = left-pay
    largest = max(-1,min(10000,ceil(left*10000/end[4])-1))
    if largest>=0:
        assert left>F(largest,10000)*end[4]
    if largest<10000:
        assert left<=F(largest+1,10000)*end[4]
    return [initial,nearest(pay),nearest(extra),nearest(lost),nearest(margin),
            (margin>0)-(margin<0),largest,nearest(end[10]*offer)]
out=[]
for g in panel['stats']:
    for n,d,positive,gaps,confirmed,unknown,total,adjusted,cut,fill in g:
        scale=F(10000,g[1][6]*d)
        out.append([n,confirmed,confirmed+unknown,positive,gaps,nearest(total*28*scale),
                    nearest((total*28+fill)*scale),int(F(10000*adjusted,total)),
                    min(10000,int(F(10000*(adjusted+cut),total))),cut])
history = dict((row[0],row) for row in h['rows'])
for j in range(1,6):
    first,last = [history[t][j] for t in (min(history),max(history))]
    changes = [history[t+2592000][j]-row[j] for t,row in history.items() if t+2592000 in history]
    out.append([first,last,last-first,min(changes),max(changes),len(changes)])
assert out==sum(result['groups'],[])+result['holders']
for r in result['runs']:
    a = r['settings']
    scenarios = [[simulate(i,a,y) for y in range(20)] for i in range(8)]
    band = []
    for year in zip(*scenarios):
        vals = [v[4] for v in year]
        band.append([sum(v[5]>0 for v in year),min(vals),max(vals),min(v[6] for v in year)])
    assert scenarios[a[0]]==r['curve'] and band==r['envelope']
    out.extend(r['curve']+band)
    print(a,'all eight lower through year 20 from',next((j+1 for j in range(20) if all(t[0]==8 for t in band[j:])),None))
seal=sha256((src/'lock.json').read_bytes()).hexdigest()
wire='SSGI117 '+seal+'\n'+''.join(','.join(map(str,v))+'\n' for v in out)
assert wire==Path('build/117/expected.txt').read_text()
assert sha256(wire.encode()).hexdigest()==load('manifest')['checkpoint']
print('Validated 480 case-years, thresholds and',len(out),'certified rows')
