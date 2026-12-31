"""Keep only capacity inputs for public, unspecialized 13-node application subnets."""
from pathlib import Path
import json,sys,datetime,subprocess,hashlib
url='https://ic-api.internetcomputer.org/api/v3/subnets'
path=Path('build/28')
path.mkdir(exist_ok=True,parents=True)
if '--cached' not in sys.argv:
 raw=subprocess.check_output(['curl','-fsSL','--retry','2',url])
 (path/'subnets.json').write_bytes(raw)
else:raw=(path/'subnets.json').read_bytes()
samples=json.loads(raw)['subnets']
rows=sorted([[s['subnet_id'],round(s['instruction_rate']),round(s['memory_usage'])] for s in samples
 if s['subnet_type']=='application' and s['subnet_authorization']=='public' and
 not s['sev_enabled'] and not s['subnet_specialization'] and s['total_nodes']==s['up_nodes']==13])
data=dict(url=url,observedUTC=datetime.datetime.fromtimestamp((path/'subnets.json').stat().st_mtime,datetime.timezone.utc).isoformat(),
          rawSha256=hashlib.sha256(raw).hexdigest(),observed=len(samples),
          fields=['subnet','instructionRate','memoryBytes'],rows=rows)
(path/'capacity.json').write_text(json.dumps(data,indent=2)+'\n')
print('Saved',len(rows),'of',len(samples),'subnets in build/28/.' )
