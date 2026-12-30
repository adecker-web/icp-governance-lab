"""Reproduce trial scores from receipts and time-split examples. Pure stdlib."""
from collections import Counter
from pathlib import Path
import math,json,csv
D,R=Path('data'),Path('reports')
def data(k):return json.loads((D/(k+'.json')).read_text())
def log(k):return [json.loads(x) for x in (R/(k+'.jsonl')).read_text().splitlines()]
train,test=data('train'),data('test')
Y=[x['label'] for x in test]
def metric(y,p):
    tp=sum(v>=.5 and a==1 for v,a in zip(p,y))
    tn=sum(v<.5 and a==0 for v,a in zip(p,y))
    pos=sum(y);neg=len(y)-pos
    return dict(n=len(y),tp=tp,tn=tn,fp=neg-tn,fn=pos-tp,accuracy=round((tp+tn)/len(y),5),
                balanced_accuracy=round((tp/pos+tn/neg)/2,5),adopt_recall=round(tp/pos,5),
                reject_recall=round(tn/neg,5),brier=round(sum((a-v)**2 for a,v in zip(y,p))/len(y),5))
def naive():
    # Multinomial naive Bayes on exactly the same word IDs. Unit smoothing.
    c=[Counter(),Counter()];pri=Counter()
    for t in train:
        y=t['label'];pri[y]+=1
        c[y].update(sum(t['x'],[]))
    tot=[sum(x.values())+1022 for x in c]
    def score(t,y):
        return math.log(pri[y])+sum(math.log((1+c[y][w])/tot[y]) for w in sum(t['x'],[]))
    return [1/(1+math.exp(score(t,0)-score(t,1))) for t in test]
def get_preds(k):
    rows=log(k)
    p=next(r['result'] for r in rows if r['method']=='forecast')
    assert len(p)==len(Y)
    return [v/1e6 for v in p]
def compare():
    stats={}
    for k in ['standard','nano']:
        rows=[r for r in log(k) if r['method']=='run' and r['args'][0]!=0]
        assert rows[-1]['result']['fp']==2297676983
        assert sum(x['result']['steps'] for x in rows)==9400
        stats[k]={'seconds':round(sum(x['elapsed_s'] for x in rows),3),
                  'instructions':sum(x['result']['work_instructions'] for x in rows),
                  'calls':len(rows),'fingerprint':rows[-1]['result']['fp']}
    preds=get_preds('standard')
    assert preds==get_preds('nano')
    g={'always_reject':[0.]*len(test),'always_adopt':[1.]*len(test),'naive_bayes':naive(),'transformer':preds}
    out={'live':stats,'all':{k:metric(Y,v) for k,v in g.items()}}
    ix=[i for i,t in enumerate(test) if t['action']=='Motion']
    out['motions']={k:metric([Y[i] for i in ix],[v[i] for i in ix]) for k,v in g.items()}
    unique=[];seen=set()
    for i,t in enumerate(test):
        sig=str(t['x'])
        if sig not in seen:unique.append(i)
        seen.add(sig)
    out['first_occurrence_only']={k:metric([Y[i] for i in unique],[v[i] for i in unique]) for k,v in g.items()}
    if (R/'standardlm.jsonl').exists():
        lm=[x['result'] for x in log('standardlm') if x.get('result')]
        triples=data('lm-test')
        if sum(x['n'] for x in lm)==len(triples):
            counts=Counter(t[2] for t in data('lm-train'))
            n=len(triples)
            base=-sum(math.log((1+counts[c])/(1024+sum(counts.values()))) for _,_,c in triples)/n
            out['next_word']={'trials':n,'unknown_targets':sum(c==2 for _,_,c in triples),
                'loss':sum(x['n']*x['avg_loss_micro'] for x in lm)/1e6/n,
                'hits':sum(x['correct'] for x in lm),'unigram_loss':base,
                'unigram_hits':sum(c==counts.most_common()[0][0] for _,_,c in triples)}
    with open(R/'holdout.csv','w',newline='') as h:
        w=csv.writer(h,lineterminator="\n")
        w.writerow(['proposal_id','date_utc','action','outcome','transformer_adopt_score','transformer_call','matched','nb_adopt_score','url'])
        for t,p,q in zip(test,preds,g['naive_bayes']):
            ballot=int(p>=.5)
            w.writerow([t['id'],t['date'],t['action'],['rejected','executed'][t['label']],p,['reject','adopt'][ballot],ballot==t['label'],round(q,6),'https://dashboard.internetcomputer.org/proposal/'+str(t['id'])])
    (R/'evaluation.json').write_text(json.dumps(out,indent=2)+'\n')
    print(json.dumps({k:v for k,v in out.items() if k not in ('motions','first_occurrence_only')}))
    for sub in ['motions','first_occurrence_only']:print(sub,out[sub]['transformer'])
if __name__=='__main__':compare()
