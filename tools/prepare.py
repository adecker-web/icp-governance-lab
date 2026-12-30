"""Rebuild a fixed snapshot. Use proposal text only. Never feed votes, authors or IDs."""
from pathlib import Path
from collections import Counter
import datetime as dt,random,re,sys,json
D=Path('data');D.mkdir(exist_ok=True)
def words(s): return re.findall('[a-z]+|[0-9]+',(s or '').lower())
def cut(n):return int(dt.datetime(n,1,1,tzinfo=dt.timezone.utc).timestamp())
ds=sorted((p for f in Path(sys.argv[1]).glob('page-*.json') for p in json.loads(f.read_bytes())['data']),key=lambda p:(p['proposal_timestamp_seconds'],p['proposal_id']))
assert len(ds)==len({p['proposal_id'] for p in ds})
train=[];test=[];seen=set();skip=Counter()
for p in ds:
    assert p['topic']=='TOPIC_GOVERNANCE'
    if p['status'] not in ('EXECUTED','REJECTED'):skip['other_status']+=1;continue
    a=words(p['title']);b=words(p['summary'])
    if not a+b: skip['no_lexical_tokens']+=1;continue
    key=(tuple(a),tuple(b))
    future=p['proposal_timestamp_seconds']>=cut(2026)
    if not future and not 0<p['decided_timestamp_seconds']<cut(2026):
        skip['cross_cutoff_or_missing']+=1;continue
    if not future and key in seen:skip['train_exact_duplicates']+=1;continue
    if not future:seen.add(key)
    src=dict(id=p['proposal_id'],date=dt.datetime.fromtimestamp(p['proposal_timestamp_seconds'],dt.timezone.utc).date().isoformat(),label=int(p['status']=='EXECUTED'),action=p['action'],seen_before=future and key in seen)
    (test if future else train).append((src,a,b))
assert train and test
vocab=['<reject>','<adopt>','<other>']+[x for x,n in Counter(w for _,a,b in train for w in a+b[:256]).most_common(1021)]
assert len(vocab)==1024
idx={x:i for i,x in enumerate(vocab)}
def pool(tokens):
    ids=list(dict.fromkeys(idx[x] for x in tokens if x in idx))[:24]
    return ids or [2]
def mk(items):
    out=[];lm=[]
    for meta,a,b in items:
        out.append(dict(**meta,x=[pool(a),pool(b)]))
        ws=[idx.get(w,2) for w in a+b[:256]]
        # Up to 12 evenly spaced windows per proposal.
        n=max(0,len(ws)-2)
        for i in range(min(12,n)):
            j=i*n//min(12,n)
            lm.append(ws[j:j+3])
    return out,lm
tr,tl=mk(train);te,el=mk(test)
rng=random.Random(20261229);rng.shuffle(tr);rng.shuffle(tl)
# Retain all eligible time-split cases and separately flag collisions.
signatures={tuple(tuple(a) for a in t['x']) for t in tr}
for t in te:t['same_features']=tuple(tuple(a) for a in t['x']) in signatures
summary={'raw':len(ds),'excluded':dict(skip),'train':len(tr),'train_adopt':sum(s['label'] for s in tr),'test':len(te),'test_adopt':sum(s['label'] for s in te),'test_overlap':sum(s['seen_before'] for s in te),'feature_overlap':sum(s['same_features'] for s in te),'lm_train':len(tl),'lm_test':len(el)}
for name,x in [('train',tr),('test',te),('words',vocab),('lm-train',tl),('lm-test',el),('counts',summary)]:
    (D/(name+'.json')).write_text(json.dumps(x,separators=(',',':'))+'\n')
print(summary)
