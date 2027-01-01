"""Fetch the registered public window. No raw ballots, payloads or identities are saved."""
import hashlib,json,subprocess,time
from pathlib import Path
base='https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='
def read(offset):
    return json.loads(subprocess.check_output(['curl','--retry','3','-fsSL','--max-time','60',base+str(offset)]))['data']
def oracle(r):
    a=r.get('action_nns_function')
    p=r.get('payload') or {}
    if not isinstance(p,dict):return None
    if r['action']=='InstallCode' and p.get('install_mode_name')=='CANISTER_INSTALL_MODE_UPGRADE':
        return ['upgrade',p.get('canister_id'),p.get('wasm_module_hash')]
    if r['action']!='ExecuteNnsFunction':return None
    if a=='DeployGuestosToAllSubnetNodes':return ['subnet',p.get('subnet_id'),p.get('replica_version_id')]
    if a=='DeployGuestosToSomeApiBoundaryNodes':return ['boundary',str(len(p.get('node_ids') or [])),p.get('version')]
    if a=='ReviseElectedGuestosVersions':return ['elect','guestos',p.get('replica_version_to_elect')]
    if a=='ReviseElectedHostosVersions':return ['elect','hostos',p.get('hostos_version_to_elect')]
    if a=='UpdateConfigOfSubnet':return ['configure',p.get('subnet_id')]
    return None
dest=Path('build/72')
dest.mkdir(exist_ok=True,parents=True)
offset=6078
found={}
for step in range(10):
    rows=read(offset)
    if not rows:raise RuntimeError('Empty window')
    for r in rows:
        n=int(r['proposal_id'])
        if 139601<=n<=139700:found[n]=r
    if len(found)==100:break
    missing=max(set(range(139601,139701))-set(found))
    offset=max(0,offset+int(rows[0]['proposal_id'])-missing-15)
    time.sleep(.5)
assert sorted(found)==list(range(139601,139701))
inputs=[]; keys=[]
for n,r in sorted(found.items()):
    if r['topic']=='TOPIC_NEURON_MANAGEMENT':continue
    text=r.get('title') or ''
    inputs.append(dict(id=n,title=text,digest=hashlib.sha256(text.encode()).hexdigest()))
    keys.append(dict(id=n,fields=oracle(r)))
for name,content in [('titles',inputs),('payloads',keys)]:
    (dest/(name+'.json')).write_text(json.dumps(content,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(inputs),'public proposal IDs read, without voter information')
