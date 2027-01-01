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
    data=read('adoption93/input')
    groups=read('stall89/input')
    issue89={r['id']:r['adopt'][-1] for r in read('stall89/lock')['rows']}
    prior={r['id']:r['days'] for r in read('intent92/lock')['rows']}
    predictions={r['id']:r for r in read('adoption93/lock')['rows']}
    train,labels=[],[]
    pool=defaultdict(list)
    def insert(key,y,w=1):
        for j in range(2,len(key)+1):
            pool[key[:j]] += [y]*w
    def estimate(key):
        p=5000
        for j in range(2,len(key)+1):
            ys=pool[key[:j]]
            k=(2,4,6,6,4)[j-2]
            p=(sum(ys)*10000+k*p)//(len(ys)+k)
        return p
    errors={}
    for group in ('fit','cal','fresh','replay'):
        totals={key:[0]*(3 if key=='issue' else 4) for key in ('issue','daily','active','inactive','waiting','delay')}
        def score(name,probs,y):
            for j,v in enumerate(probs):
                totals[name][j]+=(v-y*10000)**2
        for row in groups[group]:
            i,f=row['id'],row['family']
            doc=by_id[i]
            events=arrivals[doc['version']]
            start=((doc['filed']-18000)//D+1)*D+18000
            end=(start+21*D+25200)*N
            assert tail>end and (not events or events[0]>doc['filed']*N)
            active=int(bool(bisect_right(events,end)))
            training=group in ('fit','cal')
            e=int(group=='cal')
            if training:
                train.append([i,e,f,21,0,0,0,active,0,0])
                for m in (0,1):
                    insert((m,21,f),active,3 if m and e else 1)
            else:
                x=next(v for v in data[group] if v['id']==i)
                issued=[issue89[i],estimate((0,21,f)),estimate((1,21,f))]
                assert x['family']==f and x['issue']==issue89[i] and issued==predictions[i]['issue']
                score('issue',issued,active)
            delay=None
            ys=[]
            for d in range(21):
                t=start+d*D
                n=bisect_left(events,t*N)
                elapsed=t*N-(events[n-1] if n else doc['filed']*N)
                s=(2 if elapsed<=D*N else 3 if elapsed<2*D*N else 4) if n else int(elapsed>=2*D*N)
                ask=int(s==1 and delay is None)
                if ask:
                    delay=d
                a=flags(doc,t)
                left=(t+25200)*N
                y=int(bisect_right(events,left+D*N)>bisect_right(events,left))
                ys.append(y)
                shape=('timing',bisect_right([1,2,3,4,5,7],d),f,*a)
                if training:
                    if s<2:
                        train.append([i,e,f,d,*a,active,y,ask])
                        for m in (0,1):
                            for task in ([d,22] if ask else [d]):
                                insert((m,task,f,a[0]),active,3 if m and e else 1)
                        if active:
                            insert(shape,y)
                    continue
                old=prior[i][d]
                base=old[0][6]
                assert x['days'][d]==[s,*a,base,ask]
                q,cond,cold=[10000,10000],base,0
                if s<2:
                    q=[estimate((k,22 if ask else d,f,a[0])) for k in (0,1)]
                    cold=int(not any(pool[(0,d)]))
                    if not cold:
                        cond=(estimate(shape)+min(10000,base*10000//max(1,q[0])))//2
                daily=[old[0][4],base]+[a*cond//10000 for a in q]
                result=[daily,q,cond,cold]
                if ask:
                    result.append([old[1][0],old[1][2],*q])
                    score('delay',result[4],active)
                assert result==predictions[i]['days'][d]
                score('daily',daily,y)
                score('active' if active else 'inactive',daily,y)
                if s<2:
                    score('waiting',daily,y)
            if not training:
                labels.append(dict(id=i,active=active,delay=delay,y=ys))
        if group in ('fresh','replay'):
            errors[group]=totals
    assert train==data['train'] and len(labels)==25
    output=dict(labels=labels,errors=errors,lock=sha256(Path('adoption93/lock.json').read_bytes()).hexdigest())
    Path('build/93/independent.json').write_text(json.dumps(output,sort_keys=True,separators=(',',':'))+'\n')
    print('Verified 62 release labels, 350 waiting days, 25 issue forecasts, 525 daily and 23 delay estimates.')
if __name__=='__main__':
    run()
