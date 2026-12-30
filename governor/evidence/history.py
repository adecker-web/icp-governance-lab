"""Freeze development inputs and native predictions, without mixing them into live scoring."""
from sample import rows,table,base,params,P,stop,D,pair,csv,json
answers={int(x['id']):{k:int(v) for k,v in x.items()} for x in csv.DictReader(open('evidence/replay.csv'))}
sample=[x for x in rows if x['split']=='later' and x['known']]
assert set(answers)=={r['id'] for r in sample} and len(answers)==283
out=[]
for x in sample:
    engine=x['group']==3
    s=answers[x['id']]
    a=params['development']
    failure=[a['pooled'],x['phase9'],a['failure'][int(x['bad'])]['bp']]
    rev=None
    if x['cohort']<3 and not x['failed'] and x['event']+D*7<stop:
        jump=x['cohort']==0 or x['bp']-table[x['prior']]['bp']>2000
        ps=[a['pooledRoll'],base['validation']['train']['roll'][x['cohort']],a['reversal'][int(jump)]['bp']]
        hit=min([(r['event'],r['id']) for r in table.values() if r['group']==3 and not r['failed'] and x['event']<r['event']<=x['event']+D*7 and pair(r)==pair(x) and r['bp']<x['bp']],default=(0,0))[1]
        assert bool(hit)==bool(x['reversed'])
        rev=[ps,hit]
    out.append([x['id'],x['title'],int(engine),x['context'],x['refs'],int(x['bad']),x['failed'],failure,rev,[s[k] for k in ['risk','check','stance','margin','tokens']]])
assert sum(1 for r in out if r[8])==58
text=json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n'
p=P('evidence/history.json')
if p.exists():assert p.read_text()==text
else:p.write_text(text)
print(len(out),'chronological replays,',sum(r[6] for r in out),'failures.')
