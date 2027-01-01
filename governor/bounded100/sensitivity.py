"""Post-hoc influence diagnostic. Hold the input forecasts and labels fixed."""
from posttrain import read,forecast,train_policy,verified,mean,json,Path

data=read('adaptive99/input')
lessons=verified(read('survival98/training'),read('survival98/input')['train'],data['training']['lessons'])
rows=read('bounded100/report')['rows']
base=read('bounded100/posttrain')
splits=[{v[0] for v in lessons if min(v[7+k::2])<5000<=max(v[7+k::2])} for k in (0,1)]
waiting=[r for r in rows if len(r['rows'])>2]
agreement={'unanimous':[],'split':[]}
for r in waiting:
    values=r['rows'][2]['cols'][0]
    key='split' if min(values)<5000<=max(values) else 'unanimous'
    agreement[key].append([r['id'],min(values),max(values),r['active']])
assert len(waiting)==14
cases=[]
for excluded in [None,*sorted(set.union(*splits))]:
    # Omit loss terms only. Do not rebuild downstream historical expert models.
    subset=[v for v in lessons if v[0]!=excluded]
    policies=[train_policy(subset,k,True,True,False) for k in [0,1]]
    predictions={}
    for r in rows:
        predictions[r['id']]=[forecast(policies,v['cols'],v['j'],r['x'][1],r['x'][3],v['s']) for v in r['rows']]
    def risk(group,k):
        return round(mean(mean((p[k]/10000-v['target'][k])**2 for p,v in zip(predictions[r['id']],r['rows']))
                          for r in group),12)
    scores={name:[risk(v,k) for k in [0,1]] for name,v in [('all',rows),('fresh',rows[:6]),('replay',rows[6:])]}
    if excluded is None:
        for name,values in scores.items():
            assert values==base['metrics']['contextSplit'][name]
        continue
    failures=[r['id'] for r in waiting if (predictions[r['id']][2][0]>=5000)!=bool(r['active'])]
    improved=all(scores[name][k]<base['metrics'][ref][name][k] for name in ['fresh','replay']
                 for k in (0,1) for ref in ['phase100','equal'])
    cases.append(dict(omitted=excluded,scores=scores,betterInBothPeriods=improved,errorsAt12=failures))
out=dict(exploratory=True,agreement=agreement,trainingIDs=[sorted(s) for s in splits],omissions=cases)
Path('build/100/sensitivity.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(agreement)
print('Loss-term omissions',len(cases),'improve both targets in both periods',sum(c['betterInBothPeriods'] for c in cases))
for k in (0,1):
    affected=[c['scores']['all'][k] for c in cases if c['omitted'] in splits[k]]
    print('Affected',k,len(affected),min(affected),max(affected))
print([(c['omitted'],c['errorsAt12']) for c in cases])
