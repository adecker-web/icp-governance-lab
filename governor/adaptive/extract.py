"""Pair two pre-rollout signals using only the release-time NNS snapshot."""
import json
from pathlib import Path as P
pairs=json.load(open('differential/pairs.json'))
ids={p['id'] for p in pairs}
r={int(x['proposal_id']):x for f in P('build/9/raw').glob('*.json') for x in json.load(open(f))['data'] if int(x['proposal_id']) in ids}
def group(s):
    return next((k for k,words in enumerate([['stable memory','snapshot','install_code','upgrade'],['instruction','execution cost','metering'],['timer','clock','scheduler'],['canister-to-canister','inter-canister','callback','message','response'],['heap','cycles','page limit','memory'],['query','update','canister','wasm']]) if any(w in s.lower() for w in words)),6)
out=[]
for p in pairs:
    x=r[p['id']]
    assert x['executed_timestamp_seconds']==p['at']
    best='';score=0
    for s in x['summary'][:26000].splitlines():
        if not s.startswith('* [') or ') ' not in s:continue
        a=s.partition(') ')[2].partition(' ([')[0][:138].strip()
        if not a or 'Change: '+a+'.'==p['prompt']:continue
        g=group(a)
        rank=1 if g==6 else 2 if g==group(p['prompt']) else 3 if g==5 else 4
        if rank>score:best=a;score=rank
    if not best:
        best='Review persistent state after a code upgrade' if 'Same execution flags.' in p['context'] else 'Review memory accounting after a change in execution settings'
    out.append({**p,'second':'Change: '+best+'.','fallback':score==0})
path=P('adaptive/pairs.json')
s=json.dumps(out,ensure_ascii=False,indent=2)+'\n'
if path.exists():assert path.read_text()==s
else:path.write_text(s)
