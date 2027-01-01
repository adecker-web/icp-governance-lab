"""Build filing packets from the public archive. Join only past public events."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys
sys.path.insert(0,str(Path('equivalence74').resolve()))
import fetch as api
api.out=Path('build/78')
api.out.mkdir(parents=True,exist_ok=True)
def piece(lo):
 return api.fetch(lo,min(lo+499,144000),max(0,145778-min(lo+499,144000)-12))
with ThreadPoolExecutor(4) as pool:
 data={n:r for part in pool.map(piece,range(138701,144001,500)) for n,r in part.items()}
kinds={'UpdateStandardEngineReplicaVersion':'engine','DeployGuestosToAllSubnetNodes':'guest','ChangeSubnetMembership':'members','Motion':'motion'}
scope=[];excluded=[];requests=[];status={};events={}
for n,r in sorted(data.items()):
 if r.get('topic')=='TOPIC_NEURON_MANAGEMENT' or r.get('action')=='ManageNeuron':
  excluded.append(n)
  continue
 op=r.get('action_nns_function') if r.get('action')=='ExecuteNnsFunction' else r.get('action')
 k=kinds.get(op,'other')
 scope.append([n,k])
 if k in ('other','motion'):continue
 packet=dict(id=n,kind=k,filed=int(r['proposal_timestamp_seconds']),title=r.get('title') or '',args=r.get('payload'))
 requests.append(packet)
 t=[int(r.get(key+'_timestamp_seconds') or 0) for key in ('executed','failed','decided')]
 status[n]=[n,*t[:2]]
 events[n]=[sec for sec in t if sec>0]
def pending(p,r):
 # A later resolution and an unknown resolution give the same answer here.
 return (r['filed']-604800<=p['filed']<r['filed'] and
         not any(sec<r['filed'] for sec in events[p['id']]))
def key(p):
 return p['kind'],(p['args'] or {}).get('subnet_id')
def touched(p):
 a=p['args'] or {}
 return set((a.get('node_ids_add') or [])+(a.get('node_ids_remove') or []))
ordered=sorted(requests,key=lambda p:(p['filed'],p['id']))
context=[];buffer=[]
for r in ordered:
 buffer=[p for p in buffer if p['filed']>=r['filed']-604800]
 active=[p for p in buffer if p['kind']==r['kind'] and pending(p,r)]
 group=[p['id'] for p in active if key(p)==key(r)]
 shared=[p['id'] for p in active if r['kind']=='members' and key(p)!=key(r) and touched(p)&touched(r)]
 tie=any(key(p)==key(r) and p['filed']==r['filed'] for p in buffer)
 if r['id']>=139001:context.append([r['id'],group,shared,tie])
 buffer.append(r)
missing=sorted(set(range(138701,144001))-set(data))
assert len(scope)+len(excluded)+len(missing)==5300
api.save('routing',dict(records=scope,excluded=excluded,missing=missing))
api.save('requests',requests)
api.save('context',sorted(context))
api.save('status',list(status.values()))
print('Public',len(scope),'private omissions',len(excluded),'unavailable',len(missing),'modeled',len(context))
