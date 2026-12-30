"""Synthetic workload choices. No rollout decisions or outcomes."""
families=[
 ['Persist stable memory across upgrades','Install code with preserved state','Stable memory read and write','Upgrade a stored account','Snapshot persistence','Pre-upgrade state encoding','Restore a checkpoint'],
 ['Instruction cost of Wasm execution','Instruction counting for loops','Batch application execution','Deterministic slicing','Query execution charging','Instruction throughput','Reduce message overhead'],
 ['Timer callbacks','Scheduling a delayed task','Round scheduler timing','Clock advance','Periodic work','Alarm rescheduling','Timer scheduling after a tick'],
 ['Canister-to-canister communication','Inter-canister calls','Message callback delivery','Route responses','Reply context propagation','Inter-canister request payloads','Deliver responses to the caller'],
 ['Cycles charged per page','Heap memory limit','Memory page accounting','Storage reservation cost','Consumed cycles','Heap delta limit','Page limit global'],
 ['Update and query results','Application-level state','Data transformations','Observable query behavior','Read after write','Change in callable methods','Request result encoding']]
other=[5,4,3,2,1,0]
def lessons():
    for i,lines in enumerate(families):
        for j,line in enumerate(lines):
            for k,size in enumerate(['small','medium','large']):
                yield f'{i} {other[i]} {k}', 'Change: Core Protocol: '+line+'.', 'Workload: '+size+'. '+['Same execution flags.','Review changed settings.'][j%2]
