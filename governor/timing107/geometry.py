"""After scoring only. No online model or training input imports these results."""
import json
from pathlib import Path
from math import isqrt
from collections import defaultdict
from fractions import Fraction as F
from itertools import zip_longest

def get(n):return json.loads(Path('timing107/'+n+'.json').read_text())
data=get('input')
points=dict(get('snapshots'))
fixed=get('lock')['model']
cases=get('report')
docs={v['id']:v for v in json.loads(Path('forecast87/notes.json').read_text())['list']}
recs={(r['id'],r['j']):r['x'] for r in get('records')}
successful=[v for v in data['train'] if v['code'][1]]
assert len(successful)==len(fixed)-1
k=isqrt(len(successful)-1)+1
for d in [*data['fresh'],*data['replay']]:
    i=d['id']
    assert points[i][:2]==[docs[i]['components'],d['t']-docs[i]['filed']]
    assert sum(points[i][2:])==47 and all(v['h']<d['t'] for v in data['train'])

def distance(i,j):
    a,b,*x=points[i]
    c,d,*y=points[j]
    # Component distance, age in days and TV between sorted fleet shares.
    return F(abs(a-c),max(1,a,c))+F(abs(b-d),86400)+F(sum(abs(u-v) for u,v in zip_longest(x,y,fillvalue=0)),94)

def local(i,x):
    p,c,t,h,n,u,*_=x
    assert n==0  # Only the 46 scheduled, pre-switch historical observations.
    ds=[distance(i,r['id']) for r in successful]
    limit=sorted(ds)[k-1]
    def area(s):
        total=s*7200
        for (cue,delay,w),d in zip(fixed[1:],ds,strict=True):
            if d<=limit:total+=h*min(7200,max(0,s+3600-delay))*w*(1+2*(c==cue))
        return total
    return p*(area(u)-area(t))//(area(h)-area(t))

def conflicts(include):
    groups=defaultdict(list)
    for r in cases['rows']:
        i=r['id']
        for a in r['anchors']:
            x=recs[i,a['j']]+(points[i] if include else [])
            groups[tuple(x)].append([i,a['y']])
    rows=[]
    for values in groups.values():
        s=sum(y for i,y in values)
        if 0<s<len(values):
            rows.append(dict(labels=values,errors=min(s,len(values)-s),minSum=str(F(s*(len(values)-s),len(values)))))
    return rows
collisions=conflicts(False)
lower=sum(F(r['minSum']) for r in collisions)
assert sum(r['errors'] for r in collisions)==2 and lower==F(7,6)
groups={'all':{r['id'] for r in cases['rows']}}
for g in ['fresh','replay']:groups[g]={v['id'] for v in data[g]}
for j,r in enumerate(cases['families']):groups['family'+str(j+1)]=set(r['ids'])
out={}
for group,ids in groups.items():
    a=b=0
    sums=[0]*4
    errors=[0]*4
    count=0
    for row in cases['rows']:
        i=row['id']
        if i not in ids:continue
        assert len(row['anchors'])==2
        for v in row['anchors']:
            p,_,_,q=v['next']
            y=v['y']*10000
            a+=(q-p)**2
            b+=2*(p-y)*(q-p)
            vals=[p,q,F(p+q,2),local(i,recs[i,v['j']])]
            for j,value in enumerate(vals):
                sums[j]+=(value-y)**2
                errors[j]+=int((value>=5000)!=bool(y))
            count+=1
    assert sums[0]+a+b==sums[1]
    assert 4*(sums[2]-sums[0])==a+2*b
    out[group]=dict(checks=count,quadratic=a,linear=b,loss=[float(F(v,count*10**8)) for v in sums],errors=errors)
# For this observed group the entire interval (0,1] worsens the scheduled
# Brier score. This statement concerns exact mixtures without requantization.
assert out['family2']['quadratic']>0 and out['family2']['linear']>0
assert out["family2"]["quadratic"]==4179209 and out["family2"]["linear"]==2375274
result=dict(conflicts=collisions,minimumErrors=2,minimumMeanBrier=str(lower/46),augmentedConflicts=conflicts(True),
            nearest=k,models=['scheduled','timing','half','nearby'],groups=out)
print(json.dumps(result,indent=1))
Path('build/107/geometry.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
