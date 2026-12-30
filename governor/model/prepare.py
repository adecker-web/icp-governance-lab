"""Produce text-only model features. To regenerate, supply cached Dashboard API
pages of IDs 144179-145778 and the Governance-topic snapshot used in phase 1.
No tallies, proposer fields, execution state or voting decisions are read.
"""
from pathlib import Path
import json, re, sys

def encode(s):
    ids=[]
    for token in re.findall(rb'[a-z]+',(s or '').encode().lower()):
        h = 2166136261
        for ch in token:
            h=((h ^ ch)*16777619) & 0xffffffff
        value=1+h%1023
        if value not in ids: ids.append(value)
        if len(ids)==24:break
    return ' '.join(map(str,ids or [0]))

def label(p):
    a=(p.get('self_describing_action') or {}).get('type_name')
    t=p['topic'].removeprefix('TOPIC_')
    if a=='Deploy GuestOS To All Subnet Nodes': return 0
    if t=='IC_OS_VERSION_DEPLOYMENT':return 1
    if a=='Install Code' or t in ('IC_OS_VERSION_ELECTION','APPLICATION_CANISTER_MANAGEMENT','PROTOCOL_CANISTER_MANAGEMENT'):return 2
    if t in ('SUBNET_MANAGEMENT','PARTICIPANT_MANAGEMENT','NODE_ADMIN','API_BOUNDARY_NODE_MANAGEMENT'):return 3
    return 4

if __name__=='__main__':
    rows={}
    for folder in sys.argv[1:]:
        for f in sorted(Path(folder).glob('*.json')):
            for p in json.loads(f.read_bytes())['data']:
                i=int(p['proposal_id'])
                if not (144179<=i<=145778 or (p['topic']=='TOPIC_GOVERNANCE' and 140000<=i<144179)):continue
                if p['topic']=='TOPIC_NEURON_MANAGEMENT': continue
                fields=[encode(p['title']),encode(p['summary'])]
                rows[i]=[i,label(p),*fields]
    assert len(rows)>1000
    Path('model/features.csv').write_text('id,route,title,summary\n'+''.join(','.join(map(str,rows[i]))+'\n' for i in sorted(rows)))
