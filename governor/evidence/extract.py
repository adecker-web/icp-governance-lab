"""Build the public, bounded two-family extract. Reuse the 5,000-ID download.
Only proposal fields and earlier executed public actions enter each input.
"""
import json,csv,sys,io
from pathlib import Path as P
from collections import defaultdict
D=86400
data={int(z['proposal_id']):z for f in P('build/9/raw').glob('*.json') for z in json.loads(f.read_bytes())['data'] if 140779<=int(z['proposal_id'])<=145778}
assert len(data)==5000,'Run python3 predict/corpus.py first'
changes=defaultdict(list)
history=[]
for i,z in sorted(data.items()):
    kind=z['self_describing_action']['type_name']
    t=int(z['executed_timestamp_seconds'] or 0)
    if t and kind in ['Add API Boundary Nodes','Remove API Boundary Nodes','Deploy GuestOS To Some API Boundary Nodes']:
        for node in z['payload']['node_ids']:
            changes[node].append((t,i,kind.startswith('Remove')))
    if t and kind=='Update Standard Engine Replica Version':
        history.append((t,i))
def clean(z):
    return ''.join(' ' if ord(s)<32 else s for s in z)
out=io.StringIO()
w=csv.writer(out,lineterminator='\n')
w.writerow('id title excerpt nodes absent basis'.split())
for x in csv.DictReader(open('predict/frame.csv')):
    i=int(x['id']);z=data[i]
    if x['group'] not in ['3','1']:continue
    t=z['proposal_timestamp_seconds']
    if x['group']=='1':
        nodes=z['payload']['node_ids']
        refs=[max((r for r in changes[node] if r[0]<t and r[1]<i),default=(0,0,False)) for node in nodes]
        absent=sum(r[2] for r in refs) if all(r[1] for r in refs) else -1
        prior=[r[1] for r in refs]
    else:
        nodes=[];absent=0
        prior=[max((r for r in history if r[0]<t and r[1]<i),default=(0,0))[1]]
    w.writerow([i,clean((z['title'] or '')[:110]),clean(z['summary'][:135]),len(nodes),absent,' '.join(map(str,prior))])
p=P('evidence/actions.csv')
if p.exists():assert p.read_text()==out.getvalue()
else:p.write_text(out.getvalue())
print('Matched earlier decisions for',len(out.getvalue().splitlines())-1,'upgrades.')
