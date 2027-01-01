"""Rebuild immutable public filing inputs, excluding votes and resolution fields."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys, json, hashlib
sys.path.insert(0, str(Path('equivalence74').resolve()))
import fetch as api
api.out=Path('build/87')
api.out.mkdir(parents=True,exist_ok=True)
lo,hi=138701,145778
def piece(n):
    end=min(hi,n+499)
    block=api.fetch(n,end,max(0,hi-end-12))
    print('Read',n,len(block),flush=True)
    return block
with ThreadPoolExecutor(4) as pool:
    data={n:r for group in pool.map(piece,range(lo,hi+1,500)) for n,r in group.items()}
kinds={'ReviseElectedGuestosVersions':'elect','DeployGuestosToAllSubnetNodes':'deploy',
       'UpdateStandardEngineReplicaVersion':'engine','ChangeSubnetMembership':'members'}
rows=[]
for n,r in sorted(data.items()):
    if r.get('topic')=='TOPIC_NEURON_MANAGEMENT':continue
    kind=kinds.get(r.get('action_nns_function') if r.get('action')=='ExecuteNnsFunction' else r.get('action'))
    if not kind:continue
    fields=[n,int(r['proposal_timestamp_seconds']),kind,r.get('title') or '',r.get('summary') or '',r.get('url') or '',r.get('payload')]
    rows.append(fields)
api.save('public-filings',rows)
print('IDs in range',hi-lo+1,'available',len(data))
for k in kinds.values():
    a=[r for r in rows if r[2]==k]
    print(k,len(a),'summary characters',sum(len(r[4]) for r in a),'payload fields',sorted(set(s for r in a for s in (r[-1] or {}))))
