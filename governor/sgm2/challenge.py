"""Separate synthetic challenge. Each line occurs once, with one of eight scenarios."""
from pathlib import Path
import json,random
# Each group has 3 clear cases, 3 measured stops, 1 disclosure and 1 missing result.
# Texts are authored separately from lessons.py. No historic proposal facts.
lines=[
 ['Count rejected installs per replica','Surface validation time in logs','Restore the old subnet chart legends','New histogram for charging','Correct a debug label in the scheduler','Count blocks whose response timed out','Metric rewrite ships with a known regression','Emit one span per heartbeat'],
 ['Deny invalid callers with clearer wording','Check management origin on upgrades','Use the current identity to validate ingress','Retire an obsolete permission check','Check delegation depth on ingress','Prevent a controller from impersonating a user','A regression remains in caller validation','Record which principal granted access'],
 ['Revert a timer scheduling optimization','Bound execution cost for a single tick','Return an error for a duplicate response','Apply callback limits at the start of the round','Measure instructions across a paused call','Reorder execution of pending timers','Reply handling has an unresolved regression','Batch heartbeat requests per canister'],
 ['Reject oversized modules earlier','Verify table sizes before instantiation','Expand the custom data quota','Allow more public function names','Raise the limit on global references','Recalculate the module size threshold','An unfixed regression affects section parsing','Set the maximum size of a function body'],
 ['Check backup version before importing pages','Restore a snapshot without changing controllers','Reject corrupt snapshots with a typed error','Persist the subnet queue during upgrade','Rebuild the state tree after a restart','Skip a read when stable storage is empty','Outstanding regression in the restore operation','Validate checkpoint headers on load'],
 ['Reject requests from unknown peers','Revert changes to routing timeouts','Count responses dropped by a boundary node','Increase concurrent calls to the gateway','Stop retransmitting obsolete packets','Prefer the closest replica for reads','Gateway forwarding has a regression still open','Change the maximum wait for a response']
]
def generate():
    result=[]
    rand=random.Random(2201)
    for area,group in enumerate(lines):
        for i,line in enumerate(group):
            start=rand.choice([0,1000,2500,4000,6000,7500,8000,9000])
            target=min(start+rand.choice([500,1000,2000,2500]),10000)
            ok=rand.randrange(0,61)
            failed=rand.randrange(1,4) if i==5 else 0
            tests='different' if i==4 else 'missing' if i==7 else 'matched'
            limits='tighter' if i==3 else 'unchanged'
            ctx=f'Fleet {start} to {target} bp. Subnet runs {ok} ok, {failed} failed. Limits {limits}. Tests {tests}.'
            result.append(dict(text=line,context=ctx,truth=[area,3 if i==3 else 2 if i==4 else area,0 if i<3 else 2 if i==7 else 1]))
    rand.shuffle(result)
    return [dict(id=f'Q{i+1:02}',**x) for i,x in enumerate(result)]
if __name__=='__main__':
    rows=generate()
    train=Path('sgm2/train.tsv').read_text()
    assert len(set(x['text'] for x in rows))==48
    assert not any('\t'+x['text']+'\t' in train for x in rows)
    for key in ('text','context'):
        assert all('\t' not in r[key] and '\n' not in r[key] for r in rows)
    path=Path('sgm2/challenge.json')
    body=json.dumps(rows,indent=1)+'\n'
    if path.exists():assert path.read_text()==body
    else:path.write_text(body)
