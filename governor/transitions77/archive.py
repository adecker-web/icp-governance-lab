"""Split public archive proposals into input and outcome files at ingestion."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys,hashlib,json
sys.path.insert(0,str(Path('equivalence74').resolve()))
import fetch as api
out=Path('build/77');out.mkdir(parents=True,exist_ok=True)
api.out=out
def piece(r):
 lo,hi=r
 return api.fetch(lo,hi,max(0,145778-hi-8))
with ThreadPoolExecutor(3) as pool:
 data={n:r for part in pool.map(piece,[(144001,144600),(144601,145000),(145001,145400),(145401,145778)]) for n,r in part.items()}
kinds={'UpdateStandardEngineReplicaVersion':'engine','DeployGuestosToAllSubnetNodes':'guest','ChangeSubnetMembership':'members','Motion':'motion'}
scope=[];exclude=[];inputs=[];outcomes=[]
for n,r in sorted(data.items()):
 if r.get('topic')=='TOPIC_NEURON_MANAGEMENT' or r.get('action')=='ManageNeuron':
  exclude.append(n)
  continue
 op=r.get('action_nns_function') if r.get('action')=='ExecuteNnsFunction' else r.get('action')
 k=kinds.get(op,'other')
 scope.append([n,k,op])
 if k=='other':continue
 title=r.get('title') or ''
 entry=dict(id=n,kind=k,filed=int(r['proposal_timestamp_seconds']),title=title)
 if k!='motion':entry['args']=r.get('payload')
 inputs.append(entry)
 outcomes.append([n,int(r.get('executed_timestamp_seconds') or 0),int(r.get('failed_timestamp_seconds') or 0)])
missing=sorted(set(range(144001,145779))-set(data))
assert len(scope)+len(exclude)+len(missing)==1778
api.save('routing',dict(records=scope,excluded=exclude,missing=missing))
api.save('requests',inputs)
api.save('status',outcomes)
