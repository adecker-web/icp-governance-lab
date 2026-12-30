"""Bounded test-plan language, independent of historical outcomes."""
families=[
 ['Mutable global validation','Check global declarations','Resize the Wasm globals table','Global initialization change','Limit globals','Global variable type changes'],
 ['Call graph validation','Function count limit','Execution: validate function bodies','More Wasm functions','Function index changes','Module code section length'],
 ['Custom sections in the module','New metadata restrictions','Limit custom sections','Validate private custom sections','Canister section visibility','Module metadata update'],
 ['Public entry point changes','Exported function count','Query method registration','New update methods','Canister query limits','Number of callable methods'],
 ['New restrictions on exports','Cap module exports','Validate the export table','Aliases of exported globals','Export section length','Export limits on modules'],
 ['Maximum method name bytes','Validate entry point names','Long query names','Limit API name length','Exported function names','Method name validation']]
labels=['globals','functions','custom sections','exported functions','total exports','export name bytes']
other=[4,3,5,1,3,2]
def lessons():
    for i,lines in enumerate(families):
        for j,line in enumerate(lines):
            for kind in (0,1,2):
                delta=['no new conflict',labels[i]+' capped at '+str([800,40000,14,900,1500,16000][i]),'no new conflict'][kind]
                heat=['Routine','Investigate','Investigate'][kind]
                yield f'{i} {other[i]} {kind}', 'Change: '+line+'. Compatibility: '+delta+'.',f'{heat}. Rollout {(1+j%5)*2000} bp. Earlier subnet actions: {2*j+1} executed, 0 failed.'
