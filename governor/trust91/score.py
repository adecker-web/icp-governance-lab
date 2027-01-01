"""Refit all seven family-only timing panels and independently reconstruct selector decisions and scores."""
import json
from datetime import datetime,timezone
from collections import defaultdict
from hashlib import sha256
from pathlib import Path

def read(path):
    return json.loads(Path(path+'.json').read_bytes())

def start(month):
    return int(datetime(2026,month,1,tzinfo=timezone.utc).timestamp())

def close(t):
    return ((t-18000)//86400+22)*86400+43200

def cells(d,w,s,b,v):
    h=min(2,max(0,s-1))
    age=sum(d>=a for a in (1,4,8,14))
    return [('h',h),('day',h,d),('dow',h,w),('stage',s),('time',s,d),
            ('depth',b),('week',b,w),('pace',v),('age',v,age)]

def replay(train,test):
    stats=defaultdict(list)
    for r in train:
        stats['all'].append(r['y'])
        stats['family',r['family']].append(r['y'])
        for x,y in zip(r['days'],r['daily'],strict=True):
            if x[2]<2:
                if not r['y']:
                    continue
                stats['waiting',x[0]].append(1)
            for k in cells(*x):
                stats[k].append(y)
    def rate(k,p=5000,weight=2):
        return (sum(stats[k])*10000+p*weight)//(len(stats[k])+weight)
    for r in test:
        adoption=rate(('family',r['family']))
        for x,y in zip(r['days'],r['daily'],strict=True):
            d,_,s,_,_=x
            h,t,w,stage,time,b,bw,v,va=cells(*x)
            risk=len(stats['waiting',d])+1
            a=adoption*risk
            scale=10000 if s>=2 else 10000*a//(a+(10000-adoption)*(sum(stats['all'])+1))
            prior=rate(h)
            fixed=(2*rate(t,prior,6)+rate(w,prior,8))//3
            state=rate(stage,fixed,10)
            probs=[fixed,rate(time,state,5),rate(bw,rate(b,state,10),7),rate(va,rate(v,state,10),7)]
            yield [r['id'],s,y,*[scale*p//10000 for p in probs]]

def key(s,p):
    return 2*s+int(max(p)-min(p)>=1000)

def train_policy(rows):
    def best(items):
        return min(range(4),key=lambda j:sum((x[j+4]-x[3]*10000)**2 for x in items))
    base=best(rows)
    rules=[]
    for k in range(10):
        group=[x for x in rows if key(x[2],x[4:])==k]
        other=best(group)
        folds=defaultdict(int)
        for period,_,s,y,*p in group:
            t=y*10000
            folds[period]+=(p[base]-t)**2-((p[base]+p[other])//2-t)**2
        support=len({x[1] for x in group})>=8 and len(folds)>=4
        both=all(len({x[1] for x in group if x[3]==y})>=3 for y in (0,1))
        majority=sum(delta>0 for delta in folds.values())>len(folds)/2
        stable=all(sum(t for j,t in folds.items() if j!=i)>0 for i in folds)
        allow=other!=base and support and both and majority and stable
        rules.append([other,allow])
    return base,rules

def run():
    if not __debug__:
        raise RuntimeError('Python assertions required')
    old=read('stall89/input')
    data=read('experts90/input')
    issued={r['id']:r['filed'] for g in ('fit','cal') for r in old[g]}
    training=data['fit']+data['cal']
    saved=read('trust91/input')
    rows=[]
    for k,block in enumerate(saved['folds']):
        lo,hi=start(k+1),start(k+2 if k<6 else 9)
        train=[r for r in training if close(issued[r['id']])<lo]
        test=[r for r in training if lo<=issued[r['id']]<hi]
        assert [r['id'] for r in train]==block['train']
        assert [r['id'] for r in test]==block['test']
        assert block['start']==lo and block['end']==hi and block['lastClose']<lo
        rows.extend([k,*x] for x in replay(train,test))
    assert len(rows)==1029 and saved['examples']==rows
    base,rules=train_policy(rows)
    m=read('trust91/model')
    assert base==m[0][0] and rules==[[r[0],r[1]==0] for r in m[1:]]
    old_scores={r['id']:r['days'] for r in read('experts90/lock')['rows']}
    labels={r['id']:r for r in read('experts90/independent')['labels']}
    frozen=read('trust91/lock')
    predicted={r['id']:r['days'] for r in frozen['rows']}
    assert len(predicted)==len(labels)==25
    scores={}
    for g in ('fresh','replay'):
        totals={t:[0]*10 for t in ('daily','active','inactive')}
        for r in data[g]:
            i=r['id']
            for x,prev,forecast,y in zip(r['days'],old_scores[i],predicted[i],labels[i]['y'],strict=True):
                p=prev[2:6]
                other,allow=rules[key(x[2],p)]
                blend=(p[base]+p[other])//2
                values=prev[:6]+[prev[-1],p[base],blend,blend if allow else p[base]]
                assert values==forecast
                for j,v in enumerate(values):
                    for t in ('daily','active' if labels[i]['active'] else 'inactive'):
                        totals[t][j]+=(v-10000*y)**2
        scores[g]=totals
    record=dict(errors=scores,base=base,rules=rules,lock=sha256(Path('trust91/lock.json').read_bytes()).hexdigest())
    Path('build/91/independent.json').write_text(json.dumps(record,sort_keys=True,separators=(',',':'))+'\n')
    print('Verified 1,029 time-split estimates, ten decisions and 525 comparison records.')

if __name__=='__main__':
    run()
