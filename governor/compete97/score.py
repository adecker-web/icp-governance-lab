"""Replay both clocks and grouped losses independently. --inputs also reconstructs every event cutoff."""
import json,sys,importlib.util
from collections import Counter,defaultdict
from pathlib import Path
from replicate import fit,score
if not __debug__:
    raise RuntimeError('Assertions required')
spec=importlib.util.spec_from_file_location('archive96',Path('revise96/replicate.py'))
archive=importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)
read=archive.read
N,D=10**9,86400
docs={d['id']:d for d in read('forecast87/notes')['list']}
audit=read('compete97/audit')
byid={r['id']:r for r in audit}
assert len(audit)==len(byid)==75
def name(d):
    return d['text'].partition(' changes.')[0]

if '--inputs' in sys.argv:
    files=read('build/87/public-filings')
    docs87=sorted(files,key=lambda r:(r[1],r[0]))
    history={}
    for r in docs87:
        if r[2]=='elect':
            v=archive.extract(r)
            import re
            m=re.search(r'since [^\n]*?\b([a-f0-9]{40})\b',r[4],re.I|re.ASCII)
            v['base']=m[1] if m else ''
            history.setdefault(v['version'],v)
    assert len(history)==len(docs)
    for v in history.values():
        assert all(docs[v['id']][k]==val for k,val in v.items())
    seeds={s['key']:(s.get('state') or {}).get('revision') for s in read('build/78/seeds')['seeds']}
    assert len(seeds)==47
    moves=read('build/78/writes')
    def snapshot(t):
        state=seeds.copy()
        first={}
        for w in moves:
            k=w['key']
            if k not in state or int(w['ns'])>=N*t:
                continue
            old=state[k]
            new=(w.get('state') or {}).get('revision')
            if old and new and new!=old:
                first.setdefault(new,int(w['ns']))
            state[k]=new
        return Counter(state.values()),first
    for example in audit:
        d=docs[example['id']]
        f=d['filed']
        t=(1+(f-18000)//D)*D+18000
        while t<f+2*D:
            t+=D
        u=t+2*D
        count,first=snapshot(t)
        assert d['version'] not in first
        _,later=snapshot(u)
        requests=[[i,ts] for i,ts,k,_,_,_,p in files if k=='deploy' and f<=ts<u and p['replica_version_id']==d['version']]
        links=[]
        if d['kind']==1 and d['base'] and d['base']!=d['version']:
            children=[]
            peers=defaultdict(list)
            for v in history.values():
                if v['filed']>=t or v['version'] in (d['version'],d['base']) or archive.cue(v)<2:
                    continue
                if v['base']==d['version'] and v['filed']>=f-D:
                    children.append(v)
                if v['base']==d['base'] and f-56*D<=v['filed']<f and count[v['version']]:
                    peers[name(v)].append(v)
            for child in children:
                for peer in peers[name(child)]:
                    links.append(dict(peer=peer['id'],child=child['id'],label=name(peer),count=count[peer['version']]))
        confirmed=[]
        for cid in dict.fromkeys(r['child'] for r in links):
            c=docs[cid]
            stamp=later.get(c['version'])
            if stamp and c['filed']*N<stamp:
                confirmed.append([cid,str(stamp)])
        arrived=d['version'] in later
        state=1+int(bool(confirmed)) if not (arrived or requests or d['kind']!=1) else 0
        assert example['early']==dict(t=t,targets=[r for r in requests if r[1]<t],links=links)
        assert example['later']==dict(u=u,targets=requests,arrived=arrived,confirmed=confirmed,state=state)
    print('Verified 97 first filings, 75 first checks and 75 follow-ups from registry and proposal records.')

data=read('compete97/input')
train,labels=[],[]
for i,_,_,mask,dep,_,_,_,_,foot,target,y in read('context94/input')['train']:
    d=docs[i]
    c=archive.cue(d)
    assert bool(target)==bool(byid[i]['early']['targets'])
    if c==1 or mask==16 or dep==3 or foot==3 or target:
        continue
    key=name(d) if c else d['version']
    if key not in labels:
        labels.append(key)
    train.append([i,c,labels.index(key)+1,int(byid[i]['later']['state']!=0),y])
assert (train,labels)==(data['train'],data['labels'])
model=fit(train)
assert model==read('compete97/model')
lock=read('compete97/lock')
prior=read('revise96/input')
old={r['id']:r for r in read('revise96/lock')['rows']}
timing={r['id']:r for r in read('adoption93/lock')['rows']}
truth={r['id']:r for r in read('adoption93/independent')['labels']}
current={r['id']:r for r in lock['rows']}
report=read('compete97/report')
assert len(current)==len(lock['rows'])==25
sets={k:defaultdict(list) for k in ('fresh','replay','all')}
changes=[]
for key in ('fresh','replay'):
    for r,prev in zip(data[key],prior[key],strict=True):
        i,d=r['id'],r['d']
        assert (i,d)==(prev['id'],prev['d'])
        row=old[i]
        y=truth[i]['active']
        days=[v+[v[6],v[6]] for v in row['days']]
        target=dict(id=i,d=d,days=days)
        if d>=0:
            _,cue,flags,near,request=prev['x']
            early,later=byid[i]['early'],byid[i]['later']
            state=later['state']
            x=[row['delay'][6],cue,int(bool(flags%4 or request or not near)),int(bool(early['links']))]
            assert r['x']==x and r['state']==state
            a=score(model,x+[state])
            _,q,stress,_=a[0]
            late,clock,changed=a[1]
            delay=row['delay']+[stress,q]
            target.update(answer=a,delay=delay)
            days[d]=[v*timing[i]['days'][d][2]//10000 for v in delay]
            sets[key]['delay'].append((delay,y))
            if not later['arrived']:
                for name,include in [('waiting',True),('bases',not cue),('eligible',state and not x[2]),('confirmed',state==2 and not x[2])]:
                    if include:
                        sets[key][name].append(([q,clock,late],y))
            if changed:
                changes.append(dict(id=i,active=y,to=late,**{'from':q}))
        assert target==current[i]
        pairs=list(zip(days,truth[i]['y'],strict=True))
        sets[key]['daily'].extend(pairs)
        sets[key]['active' if y else 'inactive'].extend(pairs)
    for k,v in sets[key].items():
        sets['all'][k].extend(v)
assert changes==report['all']['changes']
errors={}
for key,bins in sets.items():
    errors[key]={}
    group=report['all'] if key=='all' else report['groups'][key]
    for category in ['delay','daily','active','inactive','waiting','bases','eligible','confirmed']:
        values=bins[category]
        item=group.get(category,group['follow'].get(category))
        if not values:
            assert item is None
            continue
        assert item['n']==len(values) and item['positive']==sum(y for v,y in values)
        errors[key][category]=[]
        for j,col in enumerate(lock['methods'] if len(values[0][0])==9 else ['carry','clock','confirmed']):
            a=[(v[j],y) for v,y in values]
            loss=sum((p-10000*y)**2 for p,y in a)
            gap=sum(abs(sum(p-10000*y for p,y in a if min(p//2000,4)==b)) for b in range(5))
            assert item['results'][col]['loss']==loss and item['results'][col]['abs']==gap
            assert item['over'][j]==sum(p>=5000 and not y for p,y in a)
            assert item['under'][j]==sum(p<5000 and y for p,y in a)
            errors[key][category].append([loss,gap])
out=dict(examples=len(train),changes=changes,errors=errors)
Path('build/97/independent.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+'\n')
print('Independently reproduced 525 windows, 23 first decisions,',len(sets['all']['waiting']),'follow-ups and',len(changes),'late changes.')
