"""Extract only election-time change descriptions and source features."""
import json,re
from pathlib import Path as P
rows=json.load(open('rollback/packets.json'))
ids={x['election'] for x in rows}
r={int(x['proposal_id']):x for f in P("build/9/raw").glob("*.json") for x in json.load(open(f))['data'] if int(x['proposal_id']) in ids}
assert len(r)==13
features=['wasm_memory_accessed_page_limit','MAX_GLOBALS','MAX_NUMBER_EXPORTS','MAX_WASM64_MEMORY_IN_BYTES','stable_memory_dirty_page_limit','max_wasm_stack_size']
def signature(v):
    source=P('build/11/sources',v).read_text()
    return ''.join('1' if k in source else '0' for k in features)
out={}
for x in rows:
    i=x['election'];p=r[i];at=p['executed_timestamp_seconds']
    assert 0<at<x['filed']
    if i in out:continue
    best='Routine release changes';level=0
    for s in p['summary'][:26000].splitlines():
        if not s.startswith('* [') or ') ' not in s:continue
        a=s.partition(') ')[2].partition(' ([')[0][:138].strip()
        rank=next((n for n,keys in [(4,['page limit','stable memory','timer','heap','inter-canister','canister-to-canister','instruction','cycles','snapshot']),(3,['execution','wasm','memory','scheduler']),(2,['canister','message','query','upgrade']),(1,['core protocol'])] if any(t in a.lower() for t in keys)),0)
        if rank>level:best=a;level=rank
    old=x['old'];new=x['next'];a=signature(old);b=signature(new)
    size='large' if a!=b else 'medium' if level>=3 else 'small'
    context='Workload: '+size+'. '+('Same execution flags.' if a==b else 'Review changed settings.')+' Source '+a+' to '+b+'.'
    out[i]=dict(id=i,at=at,old=old,next=new,prompt='Change: '+best+'.',context=context)
p=P('differential/pairs.json')
s=json.dumps(list(out.values()),indent=2,ensure_ascii=False)+'\n'
if p.exists():assert s==p.read_text()
else:p.write_text(s)
