"""Synthetic ICP review curriculum. Each category's final two texts are held out."""
areas=[
 ["Reduce log noise","Move timing counters","Rename a diagnostic message","Improve telemetry labels","Update status reporting","Revise instrumentation","Group metrics by subnet","Refresh tracing spans"],
 ["Check caller permissions","Validate the sender principal","Update ingress authentication","Enforce controller access","Revise request permissions","Check allowed identities","Validate a signed sender","Recheck ownership on calls"],
 ["Update message scheduling","Reorder canister callbacks","Change instruction metering","Batch replicated requests","Update execution queues","Modify round allocation","Change response dispatch","Adjust the scheduler slice"],
 ["Validate Wasm section counts","Inspect import and export sizes","Revisit global count limits","Bound function tables","Change module validation","Check custom section sizes","Measure lengths of export names","Review memory allocation ceilings"],
 ["Restore canister state","Update the snapshot format","Rework stable memory persistence","Revise checkpoint loading","Migrate stored data","Rebuild state snapshots","Change stable pages on upgrade","Modify the recovery path"],
 ["Update node transport","Change peer discovery","Improve subnet routing","Revise HTTP forwarding","Adjust network retry timing","Change gateway connections","Update ingress routing","Reduce peer connection timeouts"]
]
# Each context describes measurements rather than another reviewer's recommendation.
def packet(line,start,target,passed,failed,limits,tests):
    return (line, f'Fleet {start} to {target} bp. Subnet runs {passed} ok, {failed} failed. Limits {limits}. Tests {tests}.')
def cases(test=False):
    rows=[]
    for a,group in enumerate(areas):
        for j,line in enumerate(group):
            if (j>=6)!=test:continue
            for k in range(6):
                start=2000*((a+j+k)%5)
                success=(7*a+j+3*k)%45
                change=line
                limits='unchanged'
                runs='matched'
                failed=0
                vote=0
                if k==1:limits='tighter';vote=1
                if k==2:runs='different';vote=1
                if k==3:runs='missing';vote=2
                if k==4:
                    if j%2==0:failed=1
                    else:change+=' with a known unresolved regression'
                    vote=1
                if k==5:
                    if j%2==0:change+=' with incomplete release evidence';vote=2
                    else:change+=' after successful validation'
                prompt,context=packet(change,start,start+2000,success,failed,limits,runs)
                # A failed test calls for a replay. A tighter limit calls for a boundary check.
                check=3 if k==1 else 2 if k==2 else a
                rows.append((a,check,vote,prompt,context))
    return rows
