"""Independently reconstruct conditional branches, cutoffs and release-weighted losses."""
import importlib.util
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean, median
from math import isclose
from replicate import fit, score, projections, knots, digest, DAY, MARKS

if not __debug__:
    raise RuntimeError('Assertions required')
spec = importlib.util.spec_from_file_location('archive96','revise96/replicate.py')
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)
read = archive.read
get = lambda name: read('survival98/'+name)
N = 10**9
data, lock, report = get('input'), get('lock'), get('report')
previous = {r['id']:r for r in read('compete97/lock')['rows']}
events = {v['id']:v for v in get('events')}
rows = {r['id']:r for r in report['rows']}
frozen = {v['id']:v for v in lock['rows']}
assert len(rows)==len(events)==len(report['rows'])==23
assert len(frozen)==len(previous)==25
assert lock['inputs']==digest(data)
if '--inputs' in sys.argv:
    history = {}
    for r in sorted(read('build/87/public-filings'),key=lambda r:(r[1],r[0])):
        if r[2]!='elect':
            continue
        doc = archive.extract(r)
        match = re.search(r'since [^\n]*?\b([a-f0-9]{40})\b',r[4],re.I|re.ASCII)
        doc['base'] = match[1] if match else ''
        history.setdefault(doc['version'],doc)
    docs = {v['id']:v for v in history.values()}
    assert len(docs)==97
    state = {s['key']:(s.get('state') or {}).get('revision') for s in read('build/78/seeds')['seeds']}
    assert len(state)==47
    first = {}
    writes = read('build/78/writes')
    for w in writes:
        key = w['key']
        if key in state:
            new = (w.get('state') or {}).get('revision')
            if new and state[key] and state[key]!=new:
                first.setdefault(new,int(w['ns']))
            state[key] = new
    def recover(i,p):
        doc = docs[i]
        f = doc['filed']
        start = ((f-18000)//DAY+1)*DAY+18000
        d = 1 if start-f==DAY else 2
        t = start+d*DAY
        close = start+21*DAY+25200
        sentinel = int(writes[-1]['ns'])
        assert sentinel>N*close
        def arrival(v):
            return first.get(v['version'],sentinel)
        if arrival(doc)<t*N:
            return None,None
        peers = []
        for v in history.values():
            if v==doc or not f-DAY<=v['filed']<t or arrival(v)<t*N:
                continue
            if v['base']==doc['version'] or doc['base'] and doc['base'] in (v['base'],v['version']):
                peers.append(v)
        def relative(n):
            return str(n-N*t) if n<=N*close else None
        a = arrival(doc)
        b = min(map(arrival,peers),default=sentinel)
        x = [p,archive.cue(doc),d,int(bool(peers))]
        return (dict(id=i,t=t,x=x,peers=[v['id'] for v in peers]),
                dict(id=i,self=relative(a),peer=relative(b),cause=0 if min(a,b)>N*close else 1 if a<=b else 2))
    training = []
    for i,*rest in read('context94/input')['train']:
        r,event = recover(i,0)
        training.append({**r,**event})
        assert (event['self'] is not None)==rest[-1]
    assert training==get('training')
    for v in data['fresh']+data['replay']:
        i,d = v['id'],v['d']
        r,event = recover(i,previous[i]['delay'][8] if d>=0 else 0)
        if d<0:
            assert r is None
        else:
            assert {**r,'d':d}==v and event==events[i]
train = []
for r in get('training'):
    _,c,d,l = r['x']
    def slot(a):
        return 7 if a is None else sum(int(a)>=N*v for v in knots(d)[1:-1])
    train.append([r['id'],c,l,slot(r['self']),slot(r['peer']),r['cause']])
assert train==data['train'] and len(train)==52
m = fit(train)
assert list(map(list,m))==get('model')
subsets = [fit(train[:i]+train[i+1:]) for i in range(len(train))]
groups = defaultdict(list)
for group in ('fresh','replay'):
    for v in data[group]:
        i,d = v['id'],v['d']
        assert previous[i]['d']==d
        if d<0:
            assert frozen[i]==v
            continue
        x = v['x']
        assert x[0]==previous[i]['delay'][8]
        paths = projections(m,x)
        assert frozen[i]==dict(id=i,d=d,paths=digest(paths),first=paths[0][1])
        event = events[i]
        h = knots(d)[-1]
        a,b = [int(event[k]) if event[k] is not None else N*(h+1) for k in ('self','peer')]
        checks,causes = [],[]
        for t,choices,alternate in paths:
            if t in (DAY,h):
                observed = min(a,b)<N*t or t==h and min(a,b)==N*h
                actual = 0 if not observed else 1 if a<=b else 2
                causes.append(dict(t=t,actual=actual,values=[v[1] for v in choices]))
            if t==h or a<N*t:
                continue
            seen = int(b<N*t)
            answers = choices[:3]+[alternate if seen else choices[3]]
            row = dict(t=t,seen=seen,yes=int(a<=N*h and a<N*(t+DAY)+(t+DAY==h)),
                       by=[p[0][1] for p in answers],next=[p[0][2] for p in answers])
            if t in MARKS:
                trial = [score(sub,*x,t,seen)[0][1] for sub in subsets]+[row['by'][3]]
                row['range'] = [min(trial),max(trial)]
            checks.append(row)
        r = dict(id=i,d=d,x=x,active=int(a<=N*h),event=event,checks=checks,causes=causes,
                 intervals=[v[2] for v in paths[0][1]],late=previous[i]['answer'][1][0])
        assert r==rows[i]
        groups[group].append(r)
        groups['all'].append(r)
out = dict(training=len(train),paths=len(rows),groups={})
for key,group in groups.items():
    g = report['all'] if key=='all' else report['groups'][key]
    active = [r for r in group if r['active']]
    linked = [r for r in group if r['x'][3]]
    assert (g['n'],g['active'],g['linked'])==(len(group),len(active),len(linked))
    item = out['groups'][key] = {}
    for label,allowed in [('scores',lambda t:t in MARKS),('daily',lambda t:t%DAY==0)]:
        sub = [[c for c in r['checks'] if allowed(c['t'])] for r in group]
        result = dict(n=sum(map(len,sub)))
        assert result['n']==g[label]['n']
        for measure in ('by','next'):
            result[measure] = []
            for j in range(4):
                loss = mean(mean((c[measure][j]-10000*(r['active'] if measure=='by' else c['yes']))**2
                                 for c in checks) for r,checks in zip(group,sub,strict=True))/10**8
                assert isclose(g[label][measure][j],loss,abs_tol=1e-14)
                result[measure].append(round(loss,12))
        item[label] = result
    for j in range(4):
        hit,err,width = 0,[],[]
        for r in active:
            lo,mid,hi = r['intervals'][j]
            actual = int(r['event']['self'])
            hit += lo*N<=actual<=hi*N
            err.append(abs(actual-mid*N)/N/3600)
            width.append((hi-lo)/3600)
        s = g['interval'][j]
        assert hit==s['hits'] and isclose(median(err),s['medianError']) and isclose(mean(width),s['width'])
        for index in range(2):
            cause = [r['causes'][index] for r in linked]
            loss = mean(sum((p-10000*(target==c['actual']))**2 for p,target in zip(c['values'][j],[1,2,0]))
                        for c in cause)/10**8
            assert isclose(loss,g['cause'][index][j])
    waiting = [(r['active'],[r['late']]+c['by']) for r in group for c in r['checks'] if c['t']==2*DAY]
    assert len(waiting)==g['follow']['n']
    for j,val in enumerate(g['follow']['brier']):
        assert isclose(val,mean((a[j]-10000*y)**2 for y,a in waiting)/10**8)
Path('build/98/independent.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+'\n')
print('Verified 52 training paths, 23 conditional commitments, release losses, times, cause scores and 48-hour checks.')
