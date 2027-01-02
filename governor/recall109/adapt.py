"""Offline forecasts. The locked Lab never imports this experiment."""
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import json
from pathlib import Path
from statistics import mean
import numpy as np

def get(name):
    return json.loads(Path('recall109/'+name+'.json').read_bytes())
data,report,records=map(get,('input','report','records'))
phi={i:np.array(row,dtype=np.float64)/32767 for i,*row in get('features')}
assert len(phi)==75 and all(len(x)==576 and abs(np.linalg.norm(x)-1)<0.001 for x in phi.values())
labels={(v['id'],v['j']):v['y'] for r in report['rows'] for v in r['checks']}
rows=[]
for f in data['fresh']+data['replay']:
    for c in f['checks']:
        i,j=f['id'],c['j']
        if (i,j) not in labels:continue
        a=next(v['answer'] for v in records if v['id']==i and v['j']==j)
        cue,t,cap,p,floor=c['x'][:5]
        assert t in (0,21600)
        rows.append(dict(id=i,j=j,t=t,cue=cue,cap=cap,floor=floor,p=p,now=c['asOf'],
                         until=c['until'],y=labels[i,j],signals=a[6],team=a[5]))
rows.sort(key=lambda r:(r['now'],r['id']))
assert len(rows)==46

# Fit a ridge readout from frozen final-scale logit sensitivities.
# Per time step, center features and labels using the eligible old data only.
# Shrink toward the within-category smoothed event rate.
heads=[]
old={}
for t in (0,21600):
    group=[v for v in data['train'] if not v['code'][2] or v['code'][2]>t]
    assert max(v['code'][1] for v in group)<min(r['now'] for r in rows)
    x=np.stack([phi[v['id']] for v in group])
    y=np.array([float(0<v['code'][2]<=t+86400) for v in group])
    cue=np.array([v['code'][3] for v in group])
    center=x.mean(axis=0)
    z=x-center
    prob=[(y[cue==c].sum()+1)/(int((cue==c).sum())+2) for c in range(4)]
    residual=y-np.array([prob[c] for c in cue])
    w=z.T@np.linalg.solve(z@z.T+np.eye(len(z)),residual)
    assert np.allclose(z.T@(z@w-residual)+w,0,atol=1e-9)
    heads.append(dict(second=t,examples=len(group),intercepts=[round(float(p-w@center)*1e8) for p in prob],
                      weights=[round(float(s)*1e8) for s in w]))
    for r in rows:
        if r['t']==t:
            i=r['id']
            q=prob[r['cue']]
            alt=float(q+w@(phi[i]-center))
            stored=(heads[-1]['intercepts'][r['cue']]+np.dot(heads[-1]['weights'],phi[i]))/1e8
            assert abs(stored-alt)<1e-6
            old[i,t]=[round(q*10000),round(min(1,max(0,stored))*10000)]

def predict(r,past):
    history=[v for v in past if v['t']==r['t'] and v['cue']==r['cue'] and v['until']<r['now']]
    assert all(v['id']!=r['id'] for v in history)
    i,t,p=r['id'],r['t'],r['p']
    # Each correction is learned only from a settled Phase 108 residual.
    def correct(change):
        return max(r['floor'],min(r['cap'],p+max(-2500,min(2500,round(change)))))
    base,readout=old[i,t]
    out=dict(phase108=p,category=correct((base-p)/4),decoder=correct((readout-p)/4))
    target=np.array([v['y']*10000-v['p'] for v in history])
    out['offset']=correct(sum(target)/(8+len(history)))
    # Recursive local updates, validated against a separate dual ridge solve.
    w=np.zeros(576)
    P=np.eye(576)/8
    for v,y in zip(history,target,strict=True):
        a=phi[v['id']]
        z=P@a
        gain=z/(1+a@z)
        w+=gain*(y-w@a)
        P-=np.outer(gain,z)
    delta=w@phi[i]
    if history:
        z=np.stack([phi[v['id']] for v in history])
        dual=phi[i]@z.T@np.linalg.solve(z@z.T+8*np.eye(len(z)),target)
        assert abs(delta-dual)<1e-7
    out['memory']=correct(delta)
    return dict(id=i,j=r['j'],seen=[v['id'] for v in history],estimates=out)

def replay(exclude=()):
    # Never pass current or later outcomes into the update.
    issued=[]
    for k,r in enumerate(rows):
        past=[v for v in rows[:k] if v['id'] not in exclude]
        issued.append(predict({key:v for key,v in r.items() if key!='y'},past))
    return issued
issued=replay()
def scores(items,index=None):
    if index is None:index=list(range(len(rows)))
    def score(name):
        cases=[(items[k]['estimates'][name],rows[k]['y']) for k in index]
        return dict(loss=mean((p-10000*y)**2 for p,y in cases)/1e8,
                    fp=sum(int(p>=5000 and y==0) for p,y in cases),
                    fn=sum(int(p<5000 and y==1) for p,y in cases))
    return {name:score(name) for name in items[0]['estimates']}
full=scores(issued)
assert abs(full['phase108']['loss']-report['all']['before']['loss'])<1e-14
def flags(fn):
    selected=[r for r in rows if fn(r)]
    caught=sum((r['p']>=5000)!=r['y'] for r in selected)
    return dict(flagged=len(selected),caught=caught,cost=report['all']['none']['cost']-caught+len(selected)/4)
reviews=dict(any=flags(lambda r:r['signals']>0),minority=flags(lambda r:0<r['signals']*2<=r['team']))
periods={k:scores(issued,[j for j,r in enumerate(rows) if r['id'] in {v['id'] for v in data[k]}])
         for k in ['fresh','replay']}
# Recompute after suppressing all lessons from one release at a time.
deletions=[]
for i in sorted({r['id'] for r in rows}):
    s=scores(replay([i]))['memory']
    deletions.append(dict(id=i,**s))
result=dict(offline=True,exploratory=True,heads=heads,scores=full,periods=periods,reviews=reviews,
            issued=issued,omissions=deletions)
Path('build/109/adapt.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print(full,reviews)
print('Memory omissions',min(r['loss'] for r in deletions),max(r['loss'] for r in deletions))
print('Two readouts, 46 chronological decisions and all update checks passed.')
