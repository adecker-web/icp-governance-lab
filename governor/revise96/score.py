"""Verify the locked inputs, labels, all seven methods, reversals and grouped errors."""
import json,sys
from pathlib import Path
from replicate import read,extract,cue,score,fit
if not __debug__:
    raise RuntimeError('Assertions required')
docs={d['id']:d for d in read('forecast87/notes')['list']}
if '--inputs' in sys.argv:
    seen=set()
    for row in sorted(read('build/87/public-filings'),key=lambda v:(v[1],v[0])):
        if row[2]!='elect' or row[6]['replica_version_to_elect'] in seen:
            continue
        doc=extract(row)
        seen.add(doc['version'])
        for k,v in doc.items():
            assert docs[row[0]][k]==v,(row[0],k)
    assert len(seen)==len(docs)
    print('Raw archive matched',len(docs),'distinct first filings.')
archive=read('context94/input')
data=read('revise96/input')
labels,train,audit=[],[],[]
for row in archive['train']:
    ident,_,family,mask,dep,_,_,_,_,foot,target,y=row
    doc=docs[ident]
    code=cue(doc)
    name=doc['text'].partition(' changes.')[0]
    skip=('base' if code==0 else 'description' if code==1 else 'missing' if
          mask==16 or dep==3 or foot==3 else 'target' if target else None)
    audit.append(dict(id=ident,code=code,name=name,family=family,skip=skip))
    if skip:
        continue
    if name not in labels:
        labels.append(name)
    train.append([ident,code,labels.index(name)+1,y])
assert audit==read('revise96/audit') and labels==data['labels'] and train==data['train']
model=fit(train)
assert model==read('revise96/model')
locked=read('revise96/lock')
truth={r['id']:r for r in read('adoption93/independent')['labels']}
prior={r['id']:r for r in read('calibrate95/lock')['rows']}
context={r['id']:r for r in read('context94/lock')['rows']}
timing={r['id']:r for r in read('adoption93/lock')['rows']}
current={r['id']:r for r in locked['rows']}
report=read('revise96/report')
assert len(current)==len(locked['rows'])==25
errors={}
changes=[]
for key in ('fresh','replay'):
    counts={k:[] for k in ['daily','active','inactive','delay','kept','revised']}
    for src,item in zip(archive[key],data[key],strict=True):
        i,d=item['id'],item['d']
        assert (i,d)==(src['id'],src['d'])
        actual=truth[i]
        assert (actual['delay'] if actual['delay'] is not None else -1)==d
        days=[a+[a[2],a[2]] for a in prior[i]['days']]
        target=dict(id=i,d=d,days=days)
        if d>=0:
            (_,_,_,_,p,mask),(n,*_)=context[i]['answer']
            x=[p,cue(docs[i]),mask%16,n,src['x'][8]]
            assert item['x']==x
            answer=score(model,x)
            _,raw,final,reason=answer[0]
            estimates=prior[i]['delay']+[raw,final]
            days[d]=[v*timing[i]['days'][d][2]//10000 for v in estimates]
            target.update(answer=answer,delay=estimates)
            pair=(estimates,actual['active'])
            counts['delay'].append(pair)
            counts['kept' if reason else 'revised'].append(pair)
            if reason==0:
                assert (p<5000)!=(final<5000)
                changes.append([i,p,final,actual['active']])
        assert target==current[i],i
        pairs=list(zip(days,actual['y'],strict=True))
        counts['daily'].extend(pairs)
        counts['active' if actual['active'] else 'inactive'].extend(pairs)
    errors[key]={}
    g=report['groups'][key]
    for name,pairs in counts.items():
        if not pairs:
            assert not g[name]
            continue
        errors[key][name]=[]
        for j,method in enumerate(locked['methods']):
            cases=[(v[j],y) for v,y in pairs]
            value=sum((p-10000*y)**2 for p,y in cases)
            gap=sum(abs(sum(p-10000*y for p,y in cases if min(4,p//2000)==b)) for b in range(5))
            stats=g[name]['results'][method]
            assert (value,gap)==(stats['loss'],stats['abs'])
            if name=='delay':
                assert sum(p>=5000 and y==0 for p,y in cases)==g['over'][j]
                assert sum(p<5000 and y==1 for p,y in cases)==g['under'][j]
            errors[key][name].append([value,gap])
out=dict(examples=len(train),labels=len(labels),changes=changes,errors=errors)
Path('build/96/independent.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+'\n')
print('Rebuilt all 525 daily forecasts, 23 decisions and',len(changes),'reversals.')
