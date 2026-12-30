"""Unseen phrasings and a balanced deterministic assignment. Never imported by training."""
from itertools import permutations
import json
from pathlib import Path
writes=[
 ['save the durable counter','commit stable storage','write a persistent value'],
 ['finish a clock event','run a timer callback','register a completed tick'],
 ['edit the application row','write the app record','modify the result object']]
order=list(permutations(range(3),2))
stress=['meter the CPU and then forward a call','compute a sum then touch memory',
        'send a message before calculating','route a callback then allocate pages',
        'touch pages ahead of counting instructions','reserve memory then call a peer']
data=[]
for p,(a,b) in enumerate(order):
    for k in range(3):
        x,y=writes[a][k],writes[b][k]
        brief=[f'For migration, {x} and then {y}',f'Only {y} after we {x}',f'We must {x} before we {y}'][k]
        q=(p+2*k+1)%6
        size=['small','medium','large'][k]
        data.append(dict(id=100+p*3+k,prompt='Change: Core Protocol: '+brief+'.',
            context='Workload: '+size+'. Same execution flags. Source 000000 to 000000.',
            second='Change: '+stress[q]+'.',target=p,stress=q,shape=k))
s=json.dumps(data,indent=2)+'\n'
p=Path('stateful/holdout.json')
if p.exists():assert p.read_text()==s
else:p.write_text(s)
