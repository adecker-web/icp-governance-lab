"""Extract only stable field names, numeric tags and line numbers from the pinned public schema."""
from pathlib import Path
import subprocess, hashlib, re, json
revision='5f2655cfd8b32f04af63eedcd949e7c01276d9a2'
path='rs/nns/governance/proto/ic_nns_governance/pb/v1/governance.proto'
content=subprocess.check_output(['curl','-fsSL','--max-time','90','--retry','3',
    f'https://raw.githubusercontent.com/dfinity/ic/{revision}/{path}'])
blob=hashlib.sha1(f'blob {len(content)}'.encode()+bytes([0])+content).hexdigest()
assert blob=='71b5afff82f497082671a9a44b4de587f5b63614'
lines=content.decode().splitlines()
records=[]
for head,pattern in [('enum NnsFunction {',r'  NNS_FUNCTION_([A-Z0-9_]+) = ([0-9]+)'),
                     ('  oneof action {',r'    [A-Za-z0-9_]+ ([a-z0-9_]+) = ([0-9]+)')]:
    start=lines.index(head,0 if head.startswith('enum') else lines.index('message Proposal {'))
    for i in range(start+1,len(lines)):
        if lines[i].strip()=='}':
            break
        m=re.match(pattern,lines[i])
        if not m:
            continue
        symbol=m.group(1).lower()
        if symbol in ('unspecified','manage_neuron','execute_nns_function'):
            continue
        name=''.join(x.capitalize() for x in symbol.split('_'))
        records.append(dict(name=name,line=i+1,tag=int(m.group(2)),kind='function' if head.startswith('enum') else 'action'))
assert len(set(x['name'] for x in records))==len(records)>60
out=Path('build/75')
out.mkdir(exist_ok=True,parents=True)
catalog=dict(revision=revision,path=path,blob=blob,sha256=hashlib.sha256(content).hexdigest(),operations=sorted(records,key=lambda r:r['name']))
(out/'catalog.json').write_text(json.dumps(catalog,separators=(',',':'))+'\n')
print('Verified',len(records),'public operations at',revision)
