"""Reconstruct all pre-origin counts and score the locked forecasts from raw registry writes."""
from collections import defaultdict
from bisect import bisect_left, bisect_right
from pathlib import Path
from hashlib import sha256
import json

def read(path):
    return json.loads(Path(path+'.json').read_bytes())

def run():
    if not __debug__:
        raise RuntimeError('Run without -O')
    data,old=read('experts90/input'),read('stall89/input')
    predictions=read('experts90/lock')
    times=defaultdict(list)
    states={r['key']:(r.get('state') or {}).get('revision') for r in read('build/78/seeds')['seeds']}
    assert len(states)==47
    for w in read('build/78/writes'):
        key=w['key']
        if key not in states:
            continue
        prev=states[key]
        new=states[key]=(w.get('state') or {}).get('revision')
        if prev and new and prev!=new:
            times[new].append(int(w['ns']))
    versions={x[0]:(x[1],x[6]['replica_version_to_elect']) for x in read('build/87/public-filings') if x[2]=='elect'}
    pinned={x['id']:x['days'] for x in predictions['rows']}
    labels,errors=[],{}
    day=86400
    ns=10**9
    def bin_index(n):
        return bisect_right([1,2,6,16,30],n)
    for key,rows in data.items():
        totals={k:[0]*len(predictions['names']) for k in ('daily','active','inactive')}
        for r,prior in zip(rows,old[key],strict=True):
            i=r['id']
            assert (i,r['lm'],r['family'])==(prior['id'],prior['lm'],prior['family'])
            filed,version=versions[i]
            events=sorted(times[version])
            origin=((filed-18000)//day+1)*day+18000
            close=(origin+21*day+25200)*ns
            assert close<int(w['ns'])
            assert not events or events[0]>filed*ns
            deployed=int(bool(bisect_right(events,close)))
            y=[]
            for d in range(21):
                t=origin+d*day
                n=bisect_left(events,t*ns)
                recent=n-bisect_left(events,(t-day)*ns)
                long=t*ns-(events[n-1] if n else filed*ns)>=2*day*ns
                s=(2 if recent else 3+int(long)) if n else int(long)
                assert r['days'][d]==[d,(t//day+4)%7,s,bin_index(n),bin_index(recent)]
                start=(t+25200)*ns
                y.append(int(bisect_right(events,start+day*ns)>bisect_right(events,start)))
            if key in ('fit','cal'):
                assert (r['y'],r['daily'])==(deployed,y)
                continue
            assert 'daily' not in r and 'y' not in r
            labels.append(dict(id=i,active=deployed,y=y))
            for a,truth in zip(pinned[i],y,strict=True):
                assert len(a)==len(totals['daily'])
                for j,p in enumerate(a):
                    for task in ('daily','active' if deployed else 'inactive'):
                        totals[task][j]+=(p-truth*10000)**2
        if key in ('fresh','replay'):
            errors[key]=totals
    assert len(labels)==len(pinned)==25
    result=dict(labels=labels,errors=errors,lock=sha256(Path('experts90/lock.json').read_bytes()).hexdigest())
    Path('build/90/independent.json').write_text(json.dumps(result,sort_keys=True,separators=(',',':'))+'\n')
    print('Checked timing, stage, depth and pace at all 1,827 origins. Scored 525 forecasts per method.')

if __name__=='__main__':
    run()
