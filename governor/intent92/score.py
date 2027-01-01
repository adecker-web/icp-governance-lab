"""Replay the public timestamps and refit all five smoothing levels independently."""
from bisect import bisect_left,bisect_right
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import json
def read(name):
    return json.loads(Path(name+'.json').read_bytes())
D,N=86400,10**9

def run():
    if not __debug__:
        raise RuntimeError('Assertions are required')
    states={r['key']:(r.get('state') or {}).get('revision') for r in read('build/78/seeds')['seeds']}
    assert len(states)==47 and set(states)==set(read('stall89/keys'))
    arrivals=defaultdict(list)
    for change in read('build/78/writes'):
        k=change['key']
        if k not in states:
            continue
        old=states[k]
        new=states[k]=(change.get('state') or {}).get('revision')
        if old and new and old!=new:
            arrivals[new].append(int(change['ns']))
    tail=int(change['ns'])
    for times in arrivals.values():
        times.sort()
    docs=read('forecast87/notes')['list']
    by_id={r['id']:r for r in docs}
    tags={r['id']:r['text'].partition(' changes.')[0] for r in docs}
    requests=defaultdict(list)
    for i,t,kind,_,_,_,payload in read('build/87/public-filings'):
        if kind=='deploy':
            requests[payload['replica_version_id']].append((t,1+int('subnet_record_'+payload['subnet_id'] in states)))
        elif kind=='elect' and i in by_id:
            assert (t,payload['replica_version_to_elect'])==(by_id[i]['filed'],by_id[i]['version'])
    def flags(doc,t):
        def target(r):
            return max([0]+[kind for ts,kind in requests[r['version']] if r['filed']<=ts<t])
        def active(r):
            events=arrivals[r['version']]
            return bisect_left(events,t*N)>bisect_right(events,r['filed']*N)
        peers=[r for r in docs if r['version']!=doc['version'] and r['filed']<t]
        batch=[r for r in peers if r['filed']>=doc['filed']-D]
        competition=int(bool(batch))+int(any(active(r) or target(r)==2 for r in batch))
        similar=any(doc['filed']-56*D<=r['filed']<doc['filed'] and tags[doc['id']]==tags[r['id']] and active(r) for r in peers)
        return [competition,int(similar),target(doc)]
    data=read('intent92/input')
    before=read('stall89/input')
    base={r['id']:r['days'] for r in read('trust91/lock')['rows']}
    restart={r['id']:r['days'] for r in read('stall89/lock')['rows']}
    predictions={r['id']:r['days'] for r in read('intent92/lock')['rows']}
    train,labels=[],[]
    counts=defaultdict(list)
    def estimate(task,f,flags,prior):
        path=[task,f,*flags]
        p=5000
        out=[prior]
        for i,k in enumerate([2,4,6,6,4]):
            values=counts[tuple(path[:i+1])]
            p=(10000*sum(values)+k*p)//(len(values)+k)
            if i in (1,4):
                out.append((2*p+prior)//3)
        return out
    errors={}
    for group in ('fit','cal','fresh','replay'):
        totals={k:[0]*(3 if k=='delay' else 7) for k in ('daily','active','inactive','delay')}
        for r in before[group]:
            i=r['id']
            doc=by_id[i]
            v=doc['version']
            events=arrivals[v]
            start=((doc['filed']-18000)//D+1)*D+18000
            end=(start+21*D+25200)*N
            assert tail>end and (not events or events[0]>doc['filed']*N)
            deployed=int(bool(bisect_right(events,end)))
            f=r['family']
            delay=None
            ys=[]
            for d in range(21):
                t=start+d*D
                n=bisect_left(events,t*N)
                elapsed=t*N-(events[n-1] if n else doc['filed']*N)
                s=(2 if elapsed<=D*N else 3 if elapsed<2*D*N else 4) if n else int(elapsed>=2*D*N)
                ask=s==1 and delay is None
                if ask:
                    delay=d
                a=flags(doc,t)
                left=(t+25200)*N
                y=int(bisect_right(events,left+D*N)>bisect_right(events,left))
                ys.append(y)
                task=bisect_right([1,2,3,4,5,7],d)
                if group in ('fit','cal'):
                    if s<2:
                        for h,z in ([(task,y),(7,deployed)] if ask else [(task,y)]):
                            train.append([i,d,h,f,*a,z])
                            for j in range(1,6):
                                counts[tuple([h,f,*a][:j])].append(z)
                    continue
                old=base[i][d]
                q=restart[i][d][2][2] if ask else 10001
                x=next(v for v in data[group] if v['id']==i)
                assert x['family']==f and x['days'][d]==[s,*a,old[9],q]
                daily=estimate(task,f,a,old[9]) if s<2 else [old[9]]*3
                out=[[old[0],old[1],old[3],old[6],*daily]]
                if ask:
                    out.append(estimate(7,f,a,q))
                assert out==predictions[i][d]
                for name in ['daily','active' if deployed else 'inactive']+(['delay'] if ask else []):
                    goal=deployed if name=='delay' else y
                    for j,p in enumerate(out[int(name=='delay')]):
                        totals[name][j]+=(p-goal*10000)**2
            if group in ('fresh','replay'):
                labels.append(dict(id=i,active=deployed,delay=delay,y=ys))
        if group in ('fresh','replay'):
            errors[group]=totals
    assert train==data['train'] and len(labels)==25
    result=dict(labels=labels,errors=errors,lock=sha256(Path('intent92/lock.json').read_bytes()).hexdigest())
    Path('build/92/independent.json').write_text(json.dumps(result,sort_keys=True,separators=(',',':'))+'\n')
    print('Verified all 402 training rows, 525 daily forecasts and 23 delay estimates.')
if __name__=='__main__':
    run()
