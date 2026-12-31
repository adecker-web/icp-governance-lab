"""Fit proof-condition proposals, freeze their rankings, then open the held-out proof tasks."""
import base64
from domain import train,held,pairs,roles,prompt,kinds,resources,domain,src,out,write,require,sha,encode
from features import features,extract
from fit import ridge,np
from synthesize import prepare,certify
from search import repair
import sys

def rank(scores,p):
    # Signed margin for every allowed conjunction. No test outcome or code enters the model features.
    def value(mask):
        return sum(s if mask&bit else -s for s,bit in zip(scores,(1,2,4)))
    return sorted(domain(p),key=lambda m:(-value(m),m))

def learn(h,teaching):
    require(list(teaching)==train and set(teaching).isdisjoint(held),'Training partition changed')
    a=np.stack([h[p] for p in train]).astype('float64')/256
    def head(bit):
        y=np.array([1.0 if teaching[p]['mask']&bit else -1.0 for p in train])
        w=ridge(a,y,.025)
        return np.rint(30000*w/np.max(np.abs(w))).astype('<i2')
    w=np.stack([head(bit) for bit in (1,2,4)])
    v=w.astype('int64')
    scores={p:(v[:,:576]@h[p]+256*v[:,576]).tolist() for p in pairs}
    order={p:rank(scores[p],p) for p in pairs}
    frequency=[sum(t['mask']==m for t in teaching.values()) for m in range(8)]
    baseline=max(range(8),key=frequency.__getitem__)
    require(all(baseline in domain(p) for p in pairs),'Unsupported baseline')
    frozen=dict(training=train,held=held,features=sha((out/'lab.bin').read_bytes()),
                shape=[3,577],format='int16-le',weights=base64.b64encode(w.tobytes()).decode(),
                scores=scores,orders=order,baseline=baseline)
    return frozen,write('proposal.json',frozen)

def publish(frozen,digest,tasks,proofs,ballots):
    rows=[]
    for p in pairs:
        t=tasks[p]
        fixed=repair(p,t,domain(p))
        ranked=repair(p,t,frozen['orders'][p])
        rows.append(dict(pair=p,test=p in held,plain=fixed,guided=ranked,**t))
    require(sha((out/'proposal.json').read_bytes())==digest,'The proposal log changed after scoring')
    inputs=['Terms.lean','domain.py','features.py','synthesize.py','search.py','learn.py','PROTOCOL.md']
    report=dict(proposal=digest,proofs=proofs,source={name:sha((src/name).read_bytes()) for name in inputs},
                rows=rows,roles=[dict(role=p,pair=p.replace('A','I'),text=prompt(p),bits=v) for p,v in zip(roles,ballots)])
    stamp=write('record.json',report)
    print('Evidence',stamp,'frozen scores',digest)
    for tag in (False,True):
        rs=[r for r in rows if r['test']==tag]
        print('Test' if tag else 'Train',len(rs),'cases')
        for name in ['plain','guided']:
            print(name,'first draft',sum(len(r[name])==1 for r in rs),'attempts',sum(len(r[name]) for r in rs))
        print('Majority first draft',sum(frozen['baseline']==r['mask'] for r in rs))
    print('Admissible small examples',sum(r['count'] for r in rows),flush=True)

if __name__=='__main__':
    require(__debug__,'Enable model validation')
    prepare()
    training,tr=certify(train,'Training')
    if '--reuse-features' not in sys.argv:
        extract()
    h,ballots=features()
    frozen,digest=learn(h,training)
    print('Predictions sealed',digest,flush=True)
    if '--freeze' not in sys.argv:
        evaluation,ev=certify(held,'Evaluation')
        publish(frozen,digest,{**training,**evaluation},dict(training=tr,evaluation=ev),ballots)
