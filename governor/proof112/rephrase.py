"""Exploratory paraphrases after freezing the original predictions. No refit."""
import json
from pathlib import Path
from features import encode,datasets

_,docs=datasets()
lines=[]
for r in docs:
    a=r['args']
    if r['kind']=='engine':
        t=f"Move the Standard Engine fleet to {a['new_replica_version_id'][:7]} at {round(a['deployment_progress']*100)}% coverage"
    elif r['kind']=='guest':
        t=f"Run GuestOS {a['replica_version_id'][:7]} on {a['subnet_id'][:5]}"
    else:
        n=a['subnet_id'][:5]
        plus,minus=len(a['node_ids_add']),len(a['node_ids_remove'])
        t=f"On {n} take {minus} machines out and add {plus}" if minus else f"Grow {n} by {plus} machines in {r['title'].split(': ')[1]}"
    lines.append(t)
cols=json.loads(Path('proof112/features.json').read_text())['columns']
out=[[r['id'],s,[v[j] for j in cols]] for r,s,v in zip(docs,lines,encode(lines),strict=True)]
Path('build/112/paraphrases.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print('Encoded',len(out),'paraphrases')
