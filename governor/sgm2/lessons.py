"""Additional synthetic release summaries, never proposal IDs, votes or outcomes."""
from pathlib import Path

from importlib.util import spec_from_file_location,module_from_spec
spec=spec_from_file_location('base_lessons','sgm/lessons.py')
base=module_from_spec(spec)
spec.loader.exec_module(base)
groups=[
 ['Label rejected requests in the access log','Count failed validations in telemetry','Track a threshold in diagnostic output','Improve error responses for malformed status requests','Simplify a deprecated metric','Log overdue timers without changing execution','Drop a duplicate trace when a subnet recovers','Report message validation totals'],
 ['Reject invalid controller changes with a clearer message','Enforce caller checks during canister_info','Check source versions when changing settings','Return detailed errors for expired delegations','Refuse ingress with unsupported identity fields','Verify requester membership on management calls','Disallow special identifiers for new users','Validate caller signatures at the subnet boundary'],
 ['Change order of debit instructions in execution','Verify request metadata on the replicated path','Bound callback queue work in each round','Reject invalid instructions before scheduling','Remove redundant validation of local execution','Fix trap reporting on retry','Apply the per-round budget to deferred work','Revert an experimental scheduler tweak'],
 ['Raise the number of permitted Wasm imports','Check an export symbol length before linking','Restore the old function count ceiling','Reject unbounded module allocations with a new message','Revise the section quota on application subnets','Limit metadata for canister modules','Clarify a memory budget diagnostic','Compute the byte cap using normalized size'],
 ['Retain pages when restoring stable data','Reject malformed checkpoint metadata early','Validate ownership records on a backup before restore','Recover dirty pages after an upgrade','Correct errors in disk image import','Track snapshot versions across rounds','Revert a change to database compaction','Check stored chunks for completeness during load'],
 ['Return clearer HTTP request errors','Validate the gateway routing cache','Reject missing headers on peer connections','Fix peer retry accounting','Count block traffic on the outbound path','Revise outcall bandwidth limits','Remove an obsolete transport option','Measure queue pressure at the network edge']
]
def cases():
    rows=base.cases()
    for domain,changes in enumerate(groups):
        for n,change in enumerate(changes):
            for i in range(6):
                a=(domain*19+n*7+i*3)
                line=['Core Protocol: ','','Replica: ','Subnet: '][(a+n//2)%4]+change
                start=2000*(a%5)
                ok=(a*11+i)%47
                failed=0
                limits='unchanged'
                tests='matched'
                act=0
                check=domain
                if i==1:ok=0
                if i==2:line+=[' after tests passed',' with no change to behavior',' after successful replay',''][a%4]
                if i==3:
                    act=1
                    if n%2:failed=1+a%3
                    else:line+=[' with an unfixed regression',' with a regression still open',' with an outstanding regression'][a%3]
                if i==4:
                    act=1
                    if n%2:limits='tighter';check=3
                    else:tests='different';check=2
                if i==5:
                    act=2
                    if n%2:tests='missing'
                    else:line+=[' with incomplete release evidence',' pending verification',' with incomplete release notes'][a%3]
                rows.append((domain,check,act,*base.packet(line,start,start+2000,ok,failed,limits,tests)))
    return rows
