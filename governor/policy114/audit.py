"""Independent discounted cash flow, challenger, supply and reader checks."""
from fractions import Fraction
from itertools import product
from pathlib import Path
import hashlib,random,subprocess,json
def data(n):return json.loads(Path('policy114/'+n+'.json').read_bytes())
def audit(rows,base):
    vals=list(zip(*rows))
    def winner(x): return x.index(max(x)) if x.count(max(x))==1 else -1
    details=[]
    for i,v in enumerate(vals):
        gap=[q-max(row[:i]+row[i+1:]) for q,row in zip(v,rows)]
        smallest=min(gap)
        k=gap.index(smallest)
        vs=rows[k]
        rival=max((j for j in range(len(vs)) if i!=j),key=lambda j:vs[j])
        details.append([v[base],sum(d>0 for d in gap),max(-smallest,0),smallest,k,rival])
    firm=next((i for i,d in enumerate(details) if d[3]>0),-1)
    return [[winner(rows[base]),firm,winner([-d[2] for d in details]),len(rows)]]+details
def oracle(x):
    result=[]
    for rate in [0,5,10]:
        years=range(1,min(x[0],x[1])+1)
        pv=[Fraction(100,100+rate)**t for t in years]
        def values(args):
            up,op,benefit,lost=args
            out=[]
            for b,c,d in product([100,50,125],[100,150],[0,1]):
                # Construct each annual cash flow before discounting.
                total=-up*c+sum(v*((b*benefit if y>d else 0)-c*op-100*lost) for y,v in zip(years,pv))
                out.append(int(total))
            return out
        result.extend([[0,a,b] for a,b in product(values(x[2:6]),values(x[6:10]))])
    return result
rng=random.Random(114)
x=[p['x'] for p in data('cases')]+[[1,1]+[0]*10,[20,20]+[10**9]*10]
for h in range(1,21):
    for life in [1,5,20]:
        x.append([h,life]+[rng.randrange(10**9) for _ in range(10)])
js="""import {stress,assess} from './policy114/stress.mjs';
import {readFileSync as read} from 'node:fs';
const xs=JSON.parse(read(0));
console.log(JSON.stringify(xs.map(x=>[stress(x),assess(x)])));"""
output=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],input=json.dumps(x).encode()))
for case,(rows,report) in zip(x,output,strict=True):
    assert rows==oracle(case) and report==audit(rows,144)
    assert rows==oracle(case[:10]+[0,0])
    if report[0][1]>=0:assert report[0][0]==report[0][1]==report[0][2]
print(len(x)*432,'paired states match exact discounted cash flows, transfer controls and challenger')
lock=data('lock')
for name,h in lock['hashes'].items():assert hashlib.sha256(Path(name).read_bytes()).hexdigest()==h
raw=json.loads(Path('economics/results.json').read_bytes())['rows']
for t in range(20):
    paths=[[r[t][0] for r in p] for p in raw]
    assert paths==lock['paths'][t]
    scores=[[r[0]-v for v in r] for r in paths]
    assert audit(scores,0)==lock['supply'][t]
    assert all(sum(s==max(row) for s in row)>=1 for row in scores)
best=[t+1 for t in range(20) if all(all(p[1][j][0]<p[k][j][0] for k in [0,2,3]) for p in raw for j in range(t,20))]
assert best[0]==lock['crossing']==6
print('All 640 archived annual supplies and the earliest persistent crossover verified')
