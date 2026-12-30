"""Independent adjudication using data available before filing, linked by NNS id."""
import csv,json,math
from pathlib import Path as P
base=json.loads(P('predict/model.json').read_text())
actions={int(x['id']):x for x in csv.DictReader(open('evidence/actions.csv'))}
table={int(x['id']):{k:int(v or 0) if k not in ('old','next') else v for k,v in x.items()} for x in csv.DictReader(open('predict/frame.csv'))}
D=86400
first=base['validation']['train']['cut']
stop=base['live']['cut']
rows=[]
def pair(x):return x['old'],x['next']
def packet(x):
    if x['group']==1:
        return f"API boundary deployment. Requested nodes {x['nodes']}. Listed {x['nodes']-x['absent']}. Absent {x['absent']}."
    p=table[x['prior']]
    code=lambda v: 'A' if v==p['old'] else 'B' if v==p['next'] else 'C' if v==x['old'] else 'D'
    return f"Standard engine. Current A to B at {p['bp']} bp. Request {code(x['old'])} to {code(x['next'])} at {x['bp']} bp."
for i,a in actions.items():
    x=table[i]
    refs=list(map(int,a['basis'].split()))
    x.update(title=a['title'],excerpt=a['excerpt'],nodes=int(a['nodes']),absent=int(a['absent']),refs=refs,prior=refs[0],cohort=3,reversed=0,bad=False)
    x['known']=bool(all(refs) and x['absent']>=0)
    x['split']='early' if i<144179 and x['decision']+7*D<first else 'later' if i>=144179 and x['decision']+7*D<stop else 'gap'
    if x['event']>x['decision']+7*D:x['split']='gap'
    if x['known']:
        assert all(k<i for k in refs)
        if x['group']==3:
            p=table[x['prior']]
            assert p['event']<x['filed'] and not p['failed']
            same=pair(x)==pair(p)
            active=p['old'] if p['bp']==0 else p['next'] if p['bp']==10000 else ''
            x['bad']=x['old']==x['next'] or (not same and active!=x['old'])
            if not x['bad'] and x['bp']>(p['bp'] if same else 0):
                x['cohort']=0 if not same else 1 if x['filed']-p['event']<7200 else 2
                x['reversed']=int(any(r['group']==3 and not r['failed'] and x['event']<r['event']<=x['event']+7*D and pair(r)==pair(x) and r['bp']<x['bp'] for r in table.values()))
        else:x['bad']=x['absent']>0
        x['context']=packet(x)
        x['prompt']=x['title']+' '+x['excerpt']
        recent=any(r['id']<i and r['group']==x['group'] and r['failed'] and 0<x['filed']-r['event']<=30*D for r in table.values())
        idx=x['group']*8+4*int(recent)+2*x['long']+int(x['group']==3 and x['bad'])
        x['phase9']=base['validation']['train']['table'][idx]
    rows.append(x)
def rounded(v):return min(9999,max(1,int(10000*v+.5)))
def fit(cut):
    group=[x for x in rows if x['known'] and x['decision']+7*D<cut and x['event']<=x['decision']+7*D]
    a=base['live' if cut==stop else 'validation']
    if cut!=stop:a=a['train']
    # Shrink each binary state toward a pooled reference with 20 prior trials.
    def smooth(ys,key,prior):
        hits=sum(y[key] for y in ys)
        return dict(n=len(ys),events=hits,bp=rounded((hits+20*prior/10000)/(len(ys)+20)))
    growth=[x for x in group if not x['failed'] and x['cohort']<3 and x['event']+7*D<cut]
    return dict(failure=[smooth([x for x in group if x['bad']==k],'failed',a['rate']) for k in [0,1]],
      reversal=[smooth([x for x in growth if (x['cohort']==0 or x['bp']-table[x['prior']]['bp']>2000)==k],'reversed',a['rollBase']) for k in [0,1]],
      pooled=a['rate'],pooledRoll=a['rollBase'])
params={'development':fit(first),'live':fit(stop)}
if __name__=='__main__':
    assert len(rows)==915
    assert len([x for x in rows if x['split']=='later' and x['known']])==283
    t=json.dumps(params,indent=2)+'\n'
    p=P('evidence/fit.json')
    if p.exists():assert t==p.read_text()
    else:p.write_text(t)
    print(t)
