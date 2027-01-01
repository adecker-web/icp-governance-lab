"""Reconstruct pre-origin context and outcomes from the pinned archives, without JavaScript."""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from replicate import read, score, fixed
import json
D,N=86400,10**9

def first(filed):
    return (1+(filed-18000)//D)*D+18000

def run():
    if not __debug__:
        raise RuntimeError('Assertions required')
    data=read('context94/input')
    values=read('context94/lock')['rows']
    scores=read('context94/report')['groups']
    before=read('adoption93/lock')['rows']
    docs=read('forecast87/notes')['list']
    table={r['id']:r for r in docs}
    tags={r['id']:r['text'].partition(' changes.')[0] for r in docs}
    samples={r['id']:r for r in read('context94/source')}
    files=read('build/87/public-filings')
    seed={r['key']:r.get('state') for r in read('build/78/seeds')['seeds']}
    assert len(seed)==47 and set(seed)==set(read('stall89/keys'))
    changes=read('build/78/writes')
    moves=defaultdict(list)
    current=seed.copy()
    for w in changes:
        k=w['key']
        if k not in current:
            continue
        prev=(current[k] or {}).get('revision')
        current[k]=w.get('state')
        v=(current[k] or {}).get('revision')
        if prev and v and prev!=v:
            moves[v].append(int(w['ns']))
    def context(doc,t):
        states=seed.copy()
        for w in changes:
            if w['key'] in states and int(w['ns'])<t*N:
                states[w['key']]=w.get('state')
        def reached(r):
            return any(r['filed']*N<x<t*N for x in moves[r['version']])
        def asked(r):
            return ['subnet_record_'+p['subnet_id'] for _,when,kind,_,_,_,p in files
                    if kind=='deploy' and r['filed']<=when<t and p['replica_version_id']==r['version']]
        peer=rel=hist=0
        parent=doc['base']
        for r in docs:
            if r['id']==doc['id'] or r['filed']>=t:
                continue
            if r['filed']>=doc['filed']-D:
                evidence=reached(r) or bool(set(asked(r))&set(seed))
                peer=max(peer,1+int(evidence))
                child=r['base']==doc['version']
                if child or (parent and parent in (r['base'],r['version'])):
                    rel=max(rel,1+int(child or evidence))
            if doc['filed']-56*D<=r['filed']<doc['filed'] and tags[doc['id']]==tags[r['id']]:
                hist=max(hist,2 if reached(r) else int(first(r['filed'])+21*D+25200<t))
        count=sum((s or {}).get('revision')==parent for s in states.values())
        foot=3 if not parent else 2 if count>=24 else int(count>0)
        targets=asked(doc)
        ok=lambda k: k in states and (states[k] or {}).get('revision')==parent and states[k].get('members')
        req=0 if not targets else 1 if not set(targets)&set(seed) else 2 if all(map(ok,targets)) else 3
        return [peer,rel,hist,foot,req]
    train,errors=[],{}
    for name,rows in read('stall89/input').items():
        totals={key:[0]*(5 if key=='delay' else 3) for key in ['delay','daily','active','inactive']}
        for r in rows:
            i=r['id']
            doc=table[i]
            f=doc['filed']
            start=first(f)
            events=moves[doc['version']]
            end=start+21*D+25200
            assert int(changes[-1]['ns'])>end*N and all(x>f*N for x in events)
            active=int(any(x<=end*N for x in events))
            check=next(j for j in range(21) if start+j*D>=f+2*D)
            t=start+check*D
            delayed=not any(x<t*N for x in events)
            if delayed:
                features=fixed(doc,samples[i],r['family'])+context(doc,t)
            if name in ['fit','cal']:
                if delayed:
                    train.append([i,int(name=='cal'),*features,active])
                continue
            locked=next(v for v in values if v['id']==i)
            prior=next(v for v in before if v['id']==i)
            assert locked['d']==(check if delayed else -1)
            daily=[[day[0][-1]]*3 for day in prior['days']]
            if delayed:
                day=prior['days'][check]
                x=features+[day[4][3]]
                assert x==next(v['x'] for v in data[name] if v['id']==i)
                answer=score(train,x)
                assert answer==locked['answer']
                _,raw,_,_,guarded,_=answer[0]
                odds=[day[4][0],day[4][1],day[4][3],raw,guarded]
                assert odds==locked['delay']
                for j,p in enumerate(odds):
                    totals['delay'][j]+=(p-10000*active)**2
                daily[check][1:]=[v*day[2]//10000 for v in [raw,guarded]]
            assert daily==locked['days']
            for j,probs in enumerate(daily):
                left=(start+25200+j*D)*N
                outcome=int(any(left<x<=left+D*N for x in events))
                for key in ['daily','active' if active else 'inactive']:
                    for h,p in enumerate(probs):
                        totals[key][h]+=(p-outcome*10000)**2
        if name in ['fresh','replay']:
            for key,loss in totals.items():
                assert loss==[x['loss'] for x in scores[name][key]['results'].values()]
            errors[name]=totals
    assert len(train)==52 and train==data['train']
    result=dict(errors=errors,lock=sha256(Path('context94/lock.json').read_bytes()).hexdigest())
    Path('build/94/independent.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('Independently verified 52 examples, 23 delay forecasts and all 525 daily windows.')
if __name__=='__main__':
    run()
