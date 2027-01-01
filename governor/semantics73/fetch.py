"""Recover a fixed window of NNS proposals using the IC Dashboard API."""
import hashlib,json,subprocess,time
from pathlib import Path
base='https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='
def page(offset):
    return json.loads(subprocess.check_output(['curl','--retry','3','--max-time','65','-fsSL',base+str(offset)]))['data']
def fields(r):
    p=r.get('payload') or {}
    if r['action']!='ExecuteNnsFunction' or not isinstance(p,dict):return None
    a=r.get('action_nns_function')
    if a=='DeployGuestosToAllSubnetNodes' and set(p)=={'subnet_id','replica_version_id'}:
        return ['subnet',[p['subnet_id']],p['replica_version_id']]
    if a=='DeployGuestosToSomeApiBoundaryNodes' and set(p)=={'node_ids','version'}:
        return ['boundary',sorted(p['node_ids']),p['version']]
    return None
out=Path('build/73')
out.mkdir(exist_ok=True,parents=True)
wanted=set(range(143601,143801))
offset=1978
found={}
for step in range(12):
    batch=page(offset)
    if not batch:raise RuntimeError('Empty window')
    for r in batch:
        i=int(r['proposal_id'])
        if i in wanted:found[i]=r
    if len(found)==len(wanted):break
    offset=max(0,offset+int(batch[0]['proposal_id'])-max(wanted-set(found))-5)
    time.sleep(.4)
assert set(found)==wanted
texts=[];key=[]
for n,r in sorted(found.items()):
    if r.get('topic')=='TOPIC_NEURON_MANAGEMENT' or r.get('action')=='ManageNeuron':continue
    texts.append(dict(id=n,title=r.get('title') or '',summary=r.get('summary') or ''))
    key.append(dict(id=n,fields=fields(r)))
for name,rows in [('documents',texts),('payloads',key)]:
    data=json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/(name+'.json')).write_text(data)
    print(name,len(rows),hashlib.sha256(data.encode()).hexdigest())
