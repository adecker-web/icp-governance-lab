"""Two registered historical windows. Separate targets at ingestion. Only title records reach prediction."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path('equivalence74').resolve()))
import fetch as api
api.out=Path('build/75')
api.out.mkdir(exist_ok=True,parents=True)
titles,targets,windows=[],[],[]
for lo,hi,offset in [(142801,143600,2180),(143801,145600,160)]:
    data=api.fetch(lo,hi,offset)
    excluded=[]
    for n,r in sorted(data.items()):
        if r.get('topic')=='TOPIC_NEURON_MANAGEMENT' or r.get('action')=='ManageNeuron':
            excluded.append(n)
            continue
        title=r.get('title') or ''
        label=r.get('action_nns_function') if r.get('action')=='ExecuteNnsFunction' else r.get('action')
        assert isinstance(title,str)
        titles.append([n,title])
        targets.append([n,label or 'Unspecified'])
    windows.append(dict(lo=lo,hi=hi,missing=sorted(set(range(lo,hi+1))-set(data)),excluded=excluded))
assert len(titles)+sum(len(r['excluded'])+len(r['missing']) for r in windows)==2600
api.save('later-titles',titles)
api.save('later-key',targets)
api.save('later-window',windows)
