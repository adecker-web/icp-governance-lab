"""Offline four-action policies. No decoder, Lab or prospective state is changed."""
from collections import Counter
from math import exp,floor,fsum
from pathlib import Path
from statistics import mean
import json,sys
sys.path.insert(0,str(Path('adaptive99').resolve()))
import replicate as ref
if not __debug__:
    raise RuntimeError('Assertions required')
N=10**9
actions=range(4)
def read(name):
    return json.loads(Path(name+'.json').read_bytes())
def ns(value):
    return 10**22 if value is None else int(value)
def end(row):
    return row['t']+ref.old.knots(row['x'][2])[-1]

def verified(history,train,lessons):
    """Independently regenerate training inputs before computing any reward."""
    rows=[]
    by_id={v[0]:v for v in train}
    for r in history:
        group=[s for s in history if end(s)<r['t']]
        if len(group)<8:
            continue
        m=ref.old.fit([by_id[v['id']] for v in group])
        times=tuple(sorted(ns(v['self'])//N for v in group if v['self'] is not None))
        p=10000*len(times)//len(group)
        _,c,d,linked=r['x']
        for j,t in enumerate(ref.MARKS):
            if ns(r['self'])<t*N:
                break
            seen=int(ns(r['peer'])<t*N)
            obs=ref.experts(m,times,[p,c,d,linked,0,t,seen])
            y=int(ns(r['self'])<=(end(r)-r['t'])*N)
            z=int(ns(r['self'])<(t+ref.D)*N)
            rows.append([r['id'],j,c,linked,seen,y,z,*sum(obs,[])])
    assert rows==lessons and len(rows)==129 and len(set(a[0] for a in rows))==42
    return rows

def features(j,c,linked,seen,context):
    assert 0<=seen<=linked<=1 and 0<=c<=3 and 0<=j<=5
    return [0,1+j,7+c,11+linked+seen] if context else [0]

def distribution(theta,active):
    logits=[fsum(theta[i][a] for i in active) for a in actions]
    nums=[exp(v-max(logits)) for v in logits]
    return [v/fsum(nums) for v in nums]

def gradient(pi,reward):
    baseline=fsum(p*r for p,r in zip(pi,reward))
    return [p*(r-baseline) for p,r in zip(pi,reward)]

def train_policy(rows,k,context,split,hard):
    counts=Counter(v[0] for v in rows)
    use=[]
    for i,j,c,l,s,y,z,*v in rows:
        values=v[k::2]
        if split and not min(values)<5000<=max(values):
            continue
        target=(y,z)[k]
        rewards=[int((p>=5000)==bool(target)) if hard else -(p/10000-target)**2 for p in values]
        use.append((i,features(j,c,l,s,context),rewards,1/counts[i]))
    denom=fsum(v[3] for v in use)
    assert denom>0
    theta=[[0.0]*4 for _ in range(14 if context else 1)]
    for _ in range(128):
        diff=[[-0.01*v for v in w] for w in theta]
        for _,ids,rewards,weight in use:
            g=gradient(distribution(theta,ids),rewards)
            for i in ids:
                for a in actions:
                    diff[i][a]+=weight*g[a]/denom
        theta=[[a+b for a,b in zip(v,w)] for v,w in zip(theta,diff)]
    return dict(n=len(use),releases=len(set(v[0] for v in use)),theta=theta)

options={'all':(False,False,False),'split':(False,True,False),
         'context':(True,False,False),'contextSplit':(True,True,False),'binarySplit':(True,True,True)}
def forecast(models,cols,j,c,l,s):
    pair=[]
    for k,m in enumerate(models):
        pi=distribution(m['theta'],features(j,c,l,s,len(m['theta'])>1))
        pair.append(floor(fsum(p*w for p,w in zip(cols[k],pi))+1e-9))
    if pair[1]>pair[0]:
        pair=[(sum(pair)+1)//2]*2
    return pair

def study():
    data=read('adaptive99/input')
    history=read('survival98/training')
    rows=verified(history,read('survival98/input')['train'],data['training']['lessons'])
    policies={name:[train_policy(rows,k,*cfg) for k in [0,1]] for name,cfg in options.items()}
    # Evaluation is separate. Every model receives the same frozen inputs.
    evaluation=read('bounded100/report')['rows']
    events={r['id']:r for r in read('survival98/events')}
    prior=ref.fit(data['training'])
    assert max(end(a) for a in history)<min(a['t'] for a in evaluation)
    assert not set(v[0] for v in rows).intersection(events)
    by_release={}
    for a in evaluation:
        i=a['id']
        event=events[i]
        checks=[]
        for v in a['rows']:
            j,s=v['j'],v['s']
            t=ref.MARKS[j]
            assert ns(event['self'])>=N*t and s==int(ns(event['peer'])<N*t)
            target=[int(event['self'] is not None),int(ns(event['self'])<N*(t+ref.D))]
            assert target==v['target']
            cols=[list(c) for c in zip(*ref.score(prior,a['x']+[t,s])[5:9])]
            assert cols==v['cols']
            predictions={'equal':v['equal'],'phase100':v['value']}
            for name,models in policies.items():
                pair=forecast(models,cols,j,a['x'][1],a['x'][3],s)
                assert 0<=pair[1]<=pair[0]<=10000 and (j or pair[0]==a['x'][0])
                predictions[name]=pair
            checks.append(dict(j=j,target=target,predictions=predictions))
        by_release[i]=checks
    assert len(by_release)==23 and sum(map(len,by_release.values()))==94
    out={}
    for name in ['equal','phase100',*options]:
        metrics={}
        for group in ['fresh','replay','all']:
            ids=list(by_release) if group=='all' else [r['id'] for r in data[group] if r['d']>0]
            metrics[group]=[round(mean(mean((v['predictions'][name][k]/10000-v['target'][k])**2
                                  for v in by_release[i]) for i in ids),12) for k in [0,1]]
        waiting={i:checks[2] for i,checks in by_release.items() if len(checks)>2}
        assert len(waiting)==14
        metrics['false']=[i for i,v in waiting.items() if v['predictions'][name][0]>=5000 and not v['target'][0]]
        metrics['miss']=[i for i,v in waiting.items() if v['predictions'][name][0]<5000 and v['target'][0]]
        out[name]=metrics
    survivors=[name for name in options if not out[name]['false'] and not out[name]['miss'] and
               all(out[name][g][k]<=out[base][g][k] for g in ('fresh','replay') for k in [0,1]
                   for base in ['equal','phase100'])]
    for group in policies.values():
        for m in group:
            m['theta']=[[round(x,10) for x in line] for line in m['theta']]
    return dict(exploratory=True,live=False,qualified=survivors,metrics=out,policies=policies,checks=by_release)

if __name__=='__main__':
    result=study()
    Path('build/100/posttrain.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('Policies meeting all requirements',result['qualified'])
    for name,item in result['metrics'].items():
        print(name,[(m['n'],m['releases']) for m in result['policies'].get(name,[])],item)
