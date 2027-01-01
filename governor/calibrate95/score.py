"""Recompute chronological fits, predictions, errors and grouped calibration in Python."""
import json
from pathlib import Path
from runpy import run_path
from replicate import score

prior=run_path('context94/replicate.py')
read=prior['read']
context=read('context94/input')
filed={r['id']:r['filed'] for r in read('forecast87/notes')['list']}
first={i:18000+86400*((s-18000)//86400+1) for i,s in filed.items()}
end={i:s+21*86400+25200 for i,s in first.items()}

def refit(group,row):
    p=5000
    for k,indices in [(2,()),(4,(2,)),(6,(2,6))]:
        selected=[r for r in group if all(r[i]==row[i] for i in indices)]
        w=[1+2*r[1] for r in selected]
        p=(k*p+10000*sum(a*r[-1] for r,a in zip(selected,w)))//(k+sum(w))
    a,b=prior['score'](group,[*row[2:11],p])
    return [row[2],p,*a[1:4],a[5],b[0]]

train=[]
folds=[]
for row in context['train']:
    i,epoch,f=row[:3]
    t=first[i]+(86400 if first[i]-filed[i]==86400 else 172800)
    earlier=[r for r in context['train'] if end[r[0]]<t]
    record=dict(id=i,t=t,ids=[r[0] for r in earlier])
    folds.append(record)
    if len(earlier)<8:
        record['skip']='warmup'
        continue
    x=refit(earlier,row)
    record['x']=x
    if x[5]%16:
        record['skip']='evidence'
        continue
    train.append([i,epoch,f,x[1],x[2],x[6],row[-1]])
assert folds==read('calibrate95/folds')
assert train==read('calibrate95/input')['train']
labels={a['id']:a for a in read('adoption93/independent')['labels']}
timing={a['id']:a for a in read('adoption93/lock')['rows']}
fixed=read('calibrate95/lock')
report=read('calibrate95/report')
errors={}
for group in ('fresh','replay'):
    counts={k:[] for k in ['delay','daily','active','inactive','used','held','deferred','conflict']}
    for r in context[group]:
        i,d=r['id'],r['d']
        old=timing[i]
        lab=labels[i]
        assert d==(lab['delay'] if lab['delay'] is not None else -1)
        days=[[a[0][3]]*5 for a in old['days']]
        target=dict(id=i,d=d,days=days)
        if d>=0:
            x=refit(context['train'],[0,0,*r['x'][:9]])
            assert x[1]==r['x'][9]
            answer=score(train,x)
            _,_,blend,final,hold,diag=answer[0]
            estimates=[x[1],x[2],x[1] if x[5] else x[2],blend,final]
            days[d]=[v*old['days'][d][2]//10000 for v in estimates]
            target.update(delay=estimates,answer=answer)
            pair=(estimates,lab['active'])
            counts['delay'].append(pair)
            counts['held' if hold else 'used'].append(pair)
            if x[5]:
                counts['deferred'].append(pair)
            if diag%2:
                counts['conflict'].append(pair)
        assert target==next(a for a in fixed['rows'] if a['id']==i)
        records=list(zip(days,lab['y'],strict=True))
        counts['daily']+=records
        counts['active' if lab['active'] else 'inactive']+=records
    errors[group]={}
    g=report['groups'][group]
    for k,cases in counts.items():
        if not cases:
            assert g[k] is None
            continue
        errors[group][k]=[]
        for j,name in enumerate(fixed['methods']):
            values=[(row[j],y) for row,y in cases]
            loss=sum((p-10000*y)**2 for p,y in values)
            gap=sum(abs(sum(p-10000*y for p,y in values if min(4,p//2000)==b)) for b in range(5))
            assert (loss,gap)==tuple(g[k]['results'][name][a] for a in ('loss','abs'))
            if k=='delay':
                assert sum(p>=5000 and not y for p,y in values)==g['over'][j]
                assert sum(p<5000 and y for p,y in values)==g['under'][j]
            errors[group][k].append([loss,gap])
out=Path('build/95/independent.json')
out.parent.mkdir(exist_ok=True,parents=True)
out.write_text(json.dumps(dict(trained=len(train),folds=len(folds),errors=errors),separators=(',',':'),sort_keys=True)+'\n')
print('Python verified 52 folds, 23 delay checks, 525 daily forecasts and all group errors.')
