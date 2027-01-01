"""Independently grade the locked file from per-subnet histories, using integer ns."""
from pathlib import Path
import json, hashlib
from collections import defaultdict
from itertools import pairwise
from bisect import bisect_left, bisect_right

root=Path('build/88')
read=lambda name:json.loads(Path(name+'.json').read_bytes())
ns=10**9
day=86400
def labels(filed,arrivals):
    # First 05:00 *strictly* after the proposal, including previous midnight.
    midnight=filed-filed%day
    t=midnight+18000
    if t<=filed:
        t+=day
    noon=t+7*3600
    assert not arrivals or arrivals[0]>filed*ns
    y=int(bisect_right(arrivals,ns*(noon+21*day))>0)
    daily=[]
    for j in range(21):
        origin=ns*(t+day*j)
        before=bisect_left(arrivals,origin)
        s=(0 if before==0 else 1 if arrivals[before-1]>=origin-day*ns else 2)
        start=(noon+day*j)*ns
        end=start+day*ns
        daily.append([s,int(bisect_right(arrivals,end)>bisect_right(arrivals,start))])
    return y,daily,noon+21*day

def run():
    lock=read('select88/lock')
    panel=read('select88/panel')
    raw=read('build/78/writes')
    seeds=read('build/78/seeds')['seeds']
    histories={r['key']:[r] for r in seeds}
    assert len(histories)==47
    arrivals=defaultdict(list)
    for r in raw:
        if r['key'] in histories:
            histories[r['key']].append(r)
    for history in histories.values():
        for a,b in pairwise(sorted(history,key=lambda r:r['v'])):
            prev=(a.get('state') or {}).get('revision')
            rev=(b.get('state') or {}).get('revision')
            if prev and rev and rev!=prev:
                arrivals[rev].append(int(b['ns']))
    byid={r[0]:(r[1],r[6]['replica_version_to_elect']) for r in read('build/87/public-filings') if r[2]=='elect'}
    predictions={r['id']:r for r in lock['rows']}
    assert len(predictions)==len(lock['rows'])==25
    scores={}
    output=[]
    for group in ['train','fresh','replay']:
        loss=defaultdict(int)
        for r in panel[group]:
            filed,version=byid[r['id']]
            assert (filed,version)==(r['filed'],r['version'])
            y,days,finish=labels(filed,sorted(arrivals[version]))
            assert finish*ns<int(raw[-1]['ns'])
            assert [a[0] for a in days]==[x[2] for x in r['day']]
            if group=='train':
                assert y==r['y'] and [a[1] for a in days]==[x[3] for x in r['day']]
                continue
            p=predictions[r['id']]
            output.append(dict(id=r['id'],y=y,daily=[a[1] for a in days]))
            for name,v in zip(lock['adoption'],p['adoption'],strict=True):
                loss['adopt.'+name]+=(v-10000*y)**2
            for row,(_,event) in zip(p['days'],days,strict=True):
                for name,v in zip(lock['daily'][:len(row)],row,strict=True):
                    loss['daily.'+name]+=(v-10000*event)**2
        if loss:
            scores[group]=dict(loss)
    result=dict(labels=output,squared=scores,lock=hashlib.sha256(Path('select88/lock.json').read_bytes()).hexdigest())
    (root/'independent.json').write_text(json.dumps(result,separators=(',',':'),sort_keys=True)+'\n')
    print('Independent scores and state checks complete')
if __name__=='__main__':
    run()
