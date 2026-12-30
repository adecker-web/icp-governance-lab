"""Balanced test briefs. None are read by either trainer."""
from itertools import permutations
from pathlib import Path
import json
pairs=list(permutations(range(3),2))
phrases=[
 ['save the stable page','store a checkpoint','flush the persistent bytes','a snapshot write'],
 ['complete the timer tick','schedule a callback','advance the clock','a scheduled tick'],
 ['modify the app record','update the result','replace the user entry','an application update']]
stress=['Compute before forwarding a message','Touch the heap then count instructions',
        'Check message delivery after a page allocation','Route a call then exercise arithmetic']
rows=[]
for index,(a,b) in enumerate(pairs):
    for k in range(4):
        u,v=phrases[a][k],phrases[b][k]
        prompt=[f'First {u} then {v}',f'Only {v} after we {u}',
                f'For migration, {u} before we {v}',f'Last action was {v}'][k]
        rows.append(dict(id=201+len(rows),prompt='Change: '+prompt+'.',second='Change: '+stress[k]+'.',
            context='Workload: '+['small','medium','large'][(index+k)%3]+'.',target=index,partial=k==3))
p=Path('council/briefs.json')
s=json.dumps(rows,indent=2)+'\n'
if p.exists():assert p.read_text()==s
else:p.write_text(s)
