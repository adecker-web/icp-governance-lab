"""Public re-extraction of the frozen 5,000-ID frame. No voting data or identities."""
import csv, json, subprocess, time
from pathlib import Path
from io import StringIO
from concurrent.futures import ThreadPoolExecutor
d=Path('build/9/raw')
d.mkdir(exist_ok=True,parents=True)
lo,hi=140779,145778
def page(offset):
    f=d/f'{offset}.json'
    if not f.exists():
        raw=subprocess.check_output(['curl','-fsSL','--max-time','40','--retry','2',
          'https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='+str(offset)])
        json.loads(raw)
        f.write_bytes(raw)
        time.sleep(.3)
    return json.loads(f.read_bytes())['data']
data={}
with ThreadPoolExecutor(4) as pool:
    for batch in range(0,50000,1000):
        for xs in pool.map(page,range(batch,batch+1000,100)):
            for x in xs:
                i=int(x['proposal_id'])
                if lo<=i<=hi:data[i]=x
        if len(data)==hi-lo+1:break
assert len(data)==5000, 'Check the ID frame for gaps'
names=['Deploy GuestOS To All Subnet Nodes','Deploy GuestOS To Some API Boundary Nodes',
       'Revise Elected GuestOS Versions','Update Standard Engine Replica Version',
       'Install Code','Change Subnet Membership','Deploy HostOS To Some Nodes']
out=StringIO()
w=csv.writer(out,lineterminator='\n')
w.writerow('id filed group long decision event failed old next bp'.split())
for i,x in sorted(data.items()):
    action=x['self_describing_action']['type_name']
    if action in ['Manage Neuron','Motion']:continue
    group=names.index(action) if action in names else 7
    executed=x['executed_timestamp_seconds']
    failed=x['failed_timestamp_seconds']
    if not executed and not failed:continue
    assert x['status'] in ('EXECUTED','FAILED')
    p=x['payload']
    detail=[p['old_replica_version_id'],p['new_replica_version_id'],round(p['deployment_progress']*10000)] if group==3 else ['','','']
    w.writerow([i,x['proposal_timestamp_seconds'],group,int(len(x['summary'])>500),x['decided_timestamp_seconds'],executed or failed,int(bool(failed)),*detail])
path=Path('predict/frame.csv')
if path.exists():assert path.read_text()==out.getvalue(),'Check the downloaded API frame against the frozen extract'
else:path.write_text(out.getvalue())
print('Confirmed inputs',len(data),'terminal actions',len(out.getvalue().splitlines())-1)
