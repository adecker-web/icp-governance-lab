"""Pin display titles for the 62 historical actions and verify the Phase 7 input digests."""
from pathlib import Path as P
import csv, json, subprocess, hashlib
prior={r['id']:r for r in csv.DictReader(open('impact/replay.csv'))}
original={r['id']:r for r in csv.DictReader(open('rapid/replay.csv'))}
titles={}
for id,x in prior.items():
    assert id.isdigit()
    file=P('build/7/history')/(id+'.json')
    file.parent.mkdir(exist_ok=True,parents=True)
    if not file.exists():
        subprocess.run(['curl','-fsSL','--retry','2','--max-time','30','-o',str(file),
            'https://ic-api.internetcomputer.org/api/v3/proposals/'+id],check=True)
    p=json.loads(file.read_text())
    assert str(p['proposal_id'])==id and p['payload']['new_replica_version_id']==x['next']
    titles[id]=p['title'][:200]
    evidence='Engine deployment. Registry state, release pair or concurrency could not be verified.'
    if x['prior']:
        a=prior[x['prior']]
        state={'0':'A','1':'B'}.get(a['progress'],'split')
        def alias(s):return 'A' if s==a['old'] else 'B' if s==a['next'] else 'C' if s==x['old'] else 'D'
        evidence=f"Engine deployment. Registry pair A to B. Current fleet {state}. Requested pair {alias(x['old'])} to {alias(x['next'])}. Verify the transition."
    assert hashlib.sha256(json.dumps([titles[id],evidence],ensure_ascii=False,separators=(',',':')).encode()).hexdigest()==original[id]['input_sha256']
assert len(titles)==62
text=json.dumps(titles,indent=2,ensure_ascii=False)+'\n'
dest=P('hybrid/titles.json')
if dest.exists():assert dest.read_text()==text
else:dest.write_text(text)
