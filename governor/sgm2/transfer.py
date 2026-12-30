"""Third round, fixed only after freezing the combined fit. Distinct excerpts, no provider labels as inputs."""
import random,json
from pathlib import Path
sets=[
 ["Update rejection statistics for each code path","Sampler update lacks a test report","Check for a duplicate rollup of fees","Tag traces with the deployment region","Change log persistence rules","Move the timestamp into a string field"],
 ["Validate permissions on calls from a subnet","A revoked identity can sign requests after the change","Return a new code on denied access","Move caller validation to admission","Accept the rotated public key on retry","Check user identity on install"],
 ["Merge successful callbacks into a single work unit","The new loop still skips a ready message","Account for an extra execution slice","Update charges for an empty round","Validate the time budget on entry","Shorten the queue when execution is paused"],
 ["Return a readable error when metadata is too long","Allocation ceiling change pending review","Count every public method in the limit","Change maximum instruction cache size","Reject huge modules before decoding","Update the allowed number of tables"],
 ["Revert a change to how backup chunks are named","An upgrade deletes the user's balance on restart","Replay the log after migration","Carry forward all data on the second import","Reject a backup with a truncated header","Check section count before importing a backup"],
 ["Check the peer certificate on every reconnect","The peer fix has an unfixed regression","Requests now carry a shorter route hint","Revert packet batching for small replies","Cache signed gateway responses","Count retransmissions in congestion control"]
]
def generate():
    r=random.Random(98413)
    records=[]
    for domain,words in enumerate(sets):
        for j,text in enumerate(words):
            start=r.randrange(1,19)*500
            end=min(10000,start+r.choice([500,1000,2500]))
            limits='tighter' if j==2 else 'unchanged'
            tests={3:'different',5:'missing'}.get(j,'matched')
            fails=r.randint(1,3) if j==4 and domain%2 else 0
            truth=0 if j==0 or j==4 and fails==0 else 2 if j==5 or j==1 and domain in [0,3] else 1
            ctx=f'Fleet {start} to {end} bp. Subnet runs {r.randrange(100)} ok, {fails} failed. Limits {limits}. Tests {tests}.'
            records.append(dict(text=text,context=ctx,truth=[domain,3 if j==2 else 2 if j==3 else domain,truth]))
    r.shuffle(records)
    return [dict(id=f'C{i+1:02}',**x) for i,x in enumerate(records)]
if __name__=='__main__':
    p=Path('sgm2/transfer.json')
    s=json.dumps(generate(),indent=1)+'\n'
    if p.exists():assert p.read_text()==s
    else:p.write_text(s)
