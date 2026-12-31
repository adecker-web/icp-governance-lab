"""Rebuild the chronological rollout panel, award proxy and frozen Gen 2 similarities."""
import csv, json, sys
from pathlib import Path
from hashlib import sha256
import numpy as np
sys.path.insert(0,'gen51')
import data
src=Path('impact65')
out=Path('build/65')
out.mkdir(exist_ok=True,parents=True)
day=86400
cut=1798638000
def digest(path):
    return sha256(Path(path).read_bytes()).hexdigest()
def save(name,value):
    b=(value if isinstance(value,str) else json.dumps(value,sort_keys=True,separators=(',',':')))+'\n'
    if (src/name).exists():assert (src/name).read_bytes()==b.encode(),name
    (out/name).write_text(b)
    return digest(out/name)
def panel():
    rows=[]
    for r in csv.DictReader(open('predict/frame.csv')):
        if r['group']!='3': continue
        for k in ['id','filed','decision','event','failed','bp']:r[k]=int(r[k])
        r['pair']=[r['old'],r['next']]
        assert r['filed']<=r['decision']<=r['event']<cut and 0<=r['bp']<=10000
        rows.append(r)
    assert len({r['id'] for r in rows})==len(rows)==90
    pairs=sorted({tuple(r['pair']) for r in rows})
    past=[]
    for r in rows:
        p=max((v for v in rows if v['id']<r['id'] and v['event']<r['filed'] and not v['failed']),
              key=lambda v:v['event'],default=None)
        if not p or r['failed'] or r['old']==r['next'] or r['event']+7*day>=cut:continue
        same=p['pair']==r['pair']
        active=p['old'] if p['bp']==0 else p['next'] if p['bp']==10000 else ''
        if not same and r['old']!=active:continue
        start=p['bp'] if same else 0
        if start>=r['bp']:continue
        stage=0 if not same else 1 if r['filed']-p['event']<7200 else 2
        incident=min((v for v in rows if not v['failed'] and r['pair']==v['pair'] and v['bp']<r['bp']
                      and r['event']<v['event']<=r['event']+7*day),key=lambda v:v['event'],default={})
        past.append([r['filed'],1+pairs.index(tuple(r['pair'])),start,r['bp'],stage,r['id'],r['event'],
                     incident.get('id',0),incident.get('event',0),p['id']])
    return pairs,past
def encoder():
    assert digest('build/51/gen2.bin')=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    prompts=[dict(text=f'{stage}. Increase the rollout by {size} percentage points.',
             context='Assess seven-day reversal risk for a Standard Engine upgrade.')
             for stage in ['Start a new version pair','Continue the rollout in less than two hours',
                           'Continue the rollout after at least two hours'] for size in ['less than 20','at least 20']]
    z=data.extract('impact65','tuned',prompts)[:,:576].astype(np.float64)
    assert z.shape==(6,576)
    z-=z.mean(axis=0)
    z/=np.linalg.norm(z,axis=1)[:,None]
    weights=np.clip(np.rint(5+5*z@z.T),0,10).astype(int)
    assert np.all(weights.diagonal()==10) and np.ptp(weights)>0
    return weights.tolist()
def accounts():
    d=json.loads(Path('economics/observations.json').read_bytes())
    daily=d['daily']
    assert len(daily)==183 and daily[0][0]=='2026-06-01' and daily[-1][0]=='2026-11-30'
    net,burn,fees,providers,awards=(sum(int(r[i]) for r in daily) for i in range(1,6))
    assert net==int(d['boundaries']['1796083200'])-int(d['boundaries']['1780272000'])
    return [n*365//(183*10**8) for n in (net+burn+fees,burn+fees,providers,awards)]
if __name__=='__main__':
    pairs,rows=panel()
    sample=next(r[:5] for r in rows if r[5]==144973)
    model=dict(pairs=pairs,rows=rows,sample=sample,weights=encoder(),annual=accounts(),
        launch=1798761600,finish=1806388800,cut=cut,split=144179,
        decoder=json.loads(Path('gen51/manifest.json').read_bytes())['model'],hidden=digest('build/51/impact65.f32'),
        frame=digest('predict/frame.csv'),economics=digest('economics/observations.json'))
    tag=save('model.json',model)
    lines=['// Rebuilt by prepare.py','module {',f'  public let tag = "{tag}";',f'  public let pairs = {len(pairs)};']
    for k in ['weights','rows','sample','annual']:
        ty='[[Nat]]' if k in ['weights','rows'] else '[Nat]'
        lines.append(f'  public let {k} : {ty} = '+json.dumps(model[k],separators=(',',':'))+';')
    save('Frozen.mo','\n'.join(lines)+'\n};')
    print('Eligible',len(rows),'pairs',len(pairs),'weights',model['weights'],'annual',model['annual'],'model',tag)
