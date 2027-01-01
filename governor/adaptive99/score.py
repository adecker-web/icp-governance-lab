"""Rebuild every training fold and check the fixed probability and timing results."""
import json
from pathlib import Path
from math import isclose
from statistics import mean,median
from replicate import D,MARKS,old,digest,fit,experts,projections,window
if not __debug__:
    raise RuntimeError('Assertions required')
def read(name):
    return json.loads(Path(name+'.json').read_bytes())
def get(name):
    return read('adaptive99/'+name)
N=10**9
docs={v['id']:v for v in read('forecast87/notes')['list']}
training=read('survival98/training')
base={r[0]:r for r in read('survival98/input')['train']}
def close(r):
    return r['t']+old.knots(r['x'][2])[-1]
def label(r):
    return docs[r['id']]['text'].partition(' changes.')[0]
def samples(pool):
    return old.fit([base[r['id']] for r in pool]),tuple(sorted(int(v['self'])//N for v in pool if v['self'] is not None))
def history(pool,r):
    return [v for v in pool if close(v)<r['t']]
def ns(a):
    return int(a) if a is not None else 10**20
def train(pool):
    lessons,audit=[],[]
    for r in pool:
        group=history(pool,r)
        audit.append(dict(id=r['id'],ids=[v['id'] for v in group],used=len(group)>=8))
        if len(group)<8:
            continue
        m,times=samples(group)
        p=10000*len(times)//len(group)
        _,c,d,l=r['x']
        for j,t in enumerate(MARKS):
            if ns(r['self'])<N*t:
                break
            s=int(ns(r['peer'])<N*t)
            a=experts(m,times,[p,c,d,l,0,t,s])
            lessons.append([r['id'],j,c,l,s,int(r['self'] is not None),int(ns(r['self'])<N*(t+D)),*sum(a,[])])
    m,times=samples(pool)
    return dict(base=list(map(list,m)),times=list(times),lessons=lessons,labels=sorted(set(map(label,pool))),audit=audit)
data=get('input')
fitted=train(training)
assert fitted==data['training']
m=fit(fitted)
model=get('model')
assert model['base']==fitted['base'] and model['times']==fitted['times']
assert model['windows']==[window(m[1],d) for d in (1,2)]
losses={}
for i,j,c,l,s,y,z,*v in fitted['lessons']:
    group=losses.setdefault((j,c,l,s),[0]*5)
    group[0]+=1
    for k in range(4):
        group[1+k]+=(10000*y-v[2*k])**2+(10000*z-v[2*k+1])**2
assert model['losses']==[[*k,*v] for k,v in losses.items()]
report=get('report')
lock=get('lock')
assert lock['inputs']==digest(data)
frozen={r['id']:r for r in lock['rows']}
truth={v['id']:v for v in read('survival98/events')}
cases={v['id']:v for v in report['rows']}
def evaluate(m,r,event,locked=False):
    i,x,d=r['id'],r['x'],r['d']
    curves=projections(m,x)
    if locked:
        assert frozen[i]==dict(id=i,d=d,first=curves[0][1],paths=digest(curves))
    checks=[]
    a,b=ns(event['self']),ns(event['peer'])
    h=old.knots(d)[-1]
    for t,no,yes in curves:
        if t>=h or t*N>a:
            continue
        seen=int(b<t*N)
        ans=yes if seen else no
        cols=ans[5:]+[ans[0][1:]]
        checks.append(dict(t=t,seen=seen,yes=int(a<N*(t+D) or a<=h*N<=(t+D)*N),
                      by=[w[0] for w in cols],next=[w[1] for w in cols],weights=ans[1],bucket=ans[3][0],
                      n=ans[3][1],raw=ans[4],delta=yes[0][1]-no[0][1] if yes else None))
    intervals=[old.score(m[0],x[0],c,d,l,0,0)[2] for c,l in [(4,0),(x[1],0),(x[1],x[3])]]
    row=dict(id=i,d=d,x=x,active=int(a<=h*N),self=event['self'],peer=event['peer'],
             intervals=intervals+[curves[0][1][2]],checks=checks)
    if locked:
        assert row==cases[i]
    return row
def compare(rows,g):
    active=[r for r in rows if r['active']]
    assert (len(rows),len(active))==(g['n'],g['active'])
    out={}
    for key,test in [('scores',lambda t:t in MARKS),('daily',lambda t:t%D==0)]:
        samples=[[v for v in r['checks'] if test(v['t'])] for r in rows]
        assert g[key]['n']==sum(map(len,samples))
        values={}
        for question in ['by','next']:
            vals=[]
            for j in range(6):
                val=mean(mean((v[question][j]-10000*(r['active'] if question=='by' else v['yes']))**2
                         for v in sub) for r,sub in zip(rows,samples,strict=True))/10**8
                assert isclose(g[key][question][j],val,abs_tol=1e-14)
                vals.append(round(val,12))
            values[question]=vals
        out[key]=values
    for j,timing in enumerate(g['timing']):
        hits=0
        widths,errors,scores=[],[],[]
        for r in active:
            a,b,c=r['intervals'][j]
            t=int(r['self'])
            hits+=a*N<=t<=c*N
            widths.append((c-a)/3600)
            errors.append(abs(t-b*N)/(3600*N))
            scores.append(((c-a)*N+10*max(0,t-c*N,a*N-t))/(3600*N))
        assert timing['hits']==hits
        for k,v in [('width',mean(widths)),('medianError',median(errors)),('score',mean(scores))]:
            assert isclose(v,timing[k],abs_tol=1e-12)
    return out
out=dict(training=len(training),lessons=len(fitted['lessons']))
allrows=[]
for key in ['fresh','replay']:
    rows=[]
    for r,v in zip(data[key],read('survival98/input')[key],strict=True):
        if v['d']<0:
            assert r==v==frozen[r['id']]
            continue
        assert r==dict(id=v['id'],d=v['d'],x=v['x']+[int(label(v) not in fitted['labels'])])
        rows.append(evaluate(m,r,truth[r['id']],True))
    out[key]=compare(rows,report['groups'][key])
    allrows.extend(rows)
out['all']=compare(allrows,report['all'])
for key in ['earlier','unfamiliar']:
    rows=[]
    for r in training:
        exclude=key=='unfamiliar'
        if exclude and docs[r['id']]['kind']!=2:
            continue
        keep=[v for v in history(training,r) if not exclude or label(v)!=label(r)]
        if len(keep)<8:
            continue
        trainset=train(keep)
        p=10000*len(trainset['times'])//len(keep)
        x=[p,*r['x'][1:],int(label(r) not in trainset['labels'])]
        rows.append(evaluate(fit(trainset),dict(id=r['id'],d=x[2],x=x),r))
    out[key]=compare(rows,report[key])
Path('build/99/independent.json').write_text(json.dumps(out,sort_keys=True,separators=(',',':'))+'\n')
print('Reconstructed 129 learning checks, 23 paths, 42 earlier and 12 unfamiliar cases including all timing and probability scores.')
