"""Independent paired omissions. Forecasts from the same release share a label source."""
import runpy
from fractions import Fraction as F
from statistics import median,mean
r=runpy.run_path('dissent110/replay.py')
prev,cases,train,learn,predict,get,check,side=[r[k] for k in ('prev','cases','train','learn','predict','get','check','side')]
data=get('dissent110/stress')
ids=sorted({x[13] for x,j,y,a in cases})
base=mean((F(x[3],10000)-y)**2 for x,j,y,a in cases)
assert len(cases)==46 and len(ids)==23
tests=benefit=fix=harm=both=0
low,high=1,0
distribution=[[] for c in cases]
for i in range(len(train)):
    m=learn(prev['fit'](prev['rows'][:i]+prev['rows'][i+1:]))
    assert data['teams'][i+1]==dict(id=train[i]['id'],masks=[h[1:h[0]+1] for h in m[1:3]])
    for omitted in ids:
        tests+=1
        total=harms=fixes=0
        for k,(x,j,y,a) in enumerate(cases):
            q=predict(m,x,omit=omitted)[2]
            distribution[k].append(q)
            total+=(q-10000*y)**2
            harms+=side(q)!=y==side(x[3])
            fixes+=side(q)==y!=side(x[3])
        loss=F(total,100000000*len(cases))
        low,high=min(low,loss),max(high,loss)
        benefit+=loss<base
        fix+=fixes>harms
        harm+=harms>0
        both+=loss<base and fixes>harms and not harms
s=data['summary']
assert (tests,benefit,fix,harm,both)==tuple(s[k] for k in ['tests','benefit','netFix','harms','both'])
den=len(cases)*100000000
for label,score in [('best',low),('worst',high)]:
    assert score*den==round(s[label]['loss']*den)
    detail=s[label]
    assert score*den==sum((q-10000*z[2])**2 for q,z in zip(detail['values'],cases,strict=True))
med=[]
held=[]
for k,(x,j,y,a) in enumerate(cases):
    seq=distribution[k]
    row=dict(id=x[13],j=j,min=min(seq),max=max(seq),median=int(median(seq)),
             reversals=sum(side(q)!=side(x[3]) for q in seq))
    assert data['changes'][k]==row
    med.append(row['median'])
    held.append(x[3] if side(min(seq))!=side(max(seq)) else a[2])
check(cases,med,data['median'])
check(cases,held,data['held'])
for item in data['influence']:
    keep=[c for c in cases if c[0][13]!=item['id']]
    for name,fn in [('original',lambda x,a:x[3]),('scoreOnly',lambda x,a:a[2]),
                    ('alsoOmit',lambda x,a:predict(r['model'],x,omit=item['id'])[2])]:
        assert abs(float(mean((F(fn(x,a),10000)-y)**2 for x,j,y,a in keep))-item[name])<1e-14
print('Verified all',tests,'paired omissions, forecast ranges, reversals and held-out scores.')
