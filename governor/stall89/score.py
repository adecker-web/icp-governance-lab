"""Independent release, restart and inactivity labels and integer squared errors."""
from pathlib import Path
from collections import defaultdict
from itertools import pairwise
from bisect import bisect_left,bisect_right
from hashlib import sha256
import json

def read(name):
    return json.loads(Path(name+'.json').read_bytes())

def run():
    if not __debug__:
        raise RuntimeError('Python assertions required')
    raw=read('build/78/writes')
    seeds=read('build/78/seeds')['seeds']
    histories={r['key']:[r] for r in seeds}
    assert len(histories)==47
    arrivals=defaultdict(list)
    for w in raw:
        if w['key'] in histories:
            histories[w['key']].append(w)
    for history in histories.values():
        for a,b in pairwise(sorted(history,key=lambda r:r['v'])):
            old=(a.get('state') or {}).get('revision')
            new=(b.get('state') or {}).get('revision')
            if old and new and old!=new:
                arrivals[new].append(int(b['ns']))
    doc={r[0]:(r[1],r[6]['replica_version_to_elect']) for r in read('build/87/public-filings') if r[2]=='elect'}
    data=read('stall89/input')
    saved=read('stall89/lock')
    predictions={r['id']:r for r in saved['rows']}
    scores={}
    cases=[]
    day=86400
    ns=10**9
    for group,rows in data.items():
        totals=defaultdict(int)
        def add(key,values,y):
            for i,v in enumerate(values):
                totals[key+str(i)]+=(v-y*10000)**2
        for r in rows:
            filed,version=doc[r['id']]
            assert (filed,version)==(r['filed'],r['version'])
            events=sorted(arrivals[version])
            assert not events or events[0]>filed*ns
            start=filed-filed%day+5*3600
            if start<=filed:
                start+=day
            end=(start+21*day+7*3600)*ns
            assert end<int(raw[-1]['ns'])
            def has(t,u):
                return int(bisect_right(events,u)>bisect_right(events,t))
            y=has(filed*ns,end)
            labels=[]
            stalls=set()
            for d in range(21):
                t=start+d*day
                i=bisect_left(events,t*ns)
                gap=t*ns-(events[i-1] if i else filed*ns)
                s=(2 if gap<=day*ns else 3 if gap<2*day*ns else 4) if i else int(gap>=2*day*ns)
                key=bool(i)
                ask=gap>=2*day*ns and ns*(t+7*day)<=end and key not in stalls
                if ask:
                    stalls.add(key)
                assert r['days'][d]==[d,(t//day+4)%7,s,int(ask)]
                left=(t+25200)*ns
                labels.append([has(left,left+day*ns),has(t*ns,(t+7*day)*ns) if ask else 0,
                               has(t*ns,end) if ask else 0])
            if group in ('fit','cal'):
                assert (y,labels)==(r['y'],r['outcomes'])
                continue
            assert 'y' not in r and 'outcomes' not in r
            p=predictions[r['id']]
            cases.append(dict(id=r['id'],y=y,outcomes=labels))
            add('adopt',p['adopt'],y)
            for dayrows,targets,meta in zip(p['days'],labels,r['days'],strict=True):
                assert len(dayrows)==1+2*meta[3]
                for idx,values in enumerate(dayrows):
                    add(['daily','seven','close'][idx],values,targets[idx])
        if totals:
            scores[group]=dict(totals)
    assert len(cases)==25
    payload=dict(labels=cases,errors=scores,lock=sha256(Path('stall89/lock.json').read_bytes()).hexdigest())
    out=Path('build/89/independent.json')
    out.write_text(json.dumps(payload,separators=(',',':'),sort_keys=True)+'\n')
    print('All independently reconstructed routes, training targets and release cutoffs match.')

if __name__=='__main__':
    run()
