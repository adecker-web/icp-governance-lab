"""Contrastive compatibility supervision. No proposal IDs, future outcomes or incident-specific labels."""
def lessons():
    neutral=['Improve scheduling performance','Add histogram for query latency','Refactor certificate serialization',
     'Node: disable obsolete service','Core Protocol: optimize subnet validation','Raise the maximum memory size',
     'Fix memory accounting on query calls','Core Protocol: validate new installs','Execution: count instructions',
     'Increase timeout for artifact downloads','Add metrics on reject messages','Limit outgoing request sizes',
     'Refactor the wasm compiler','Validate more headers on ingress','Improve error messages','Raise page thresholds']
    breaking=['Invalidate old modules on loading','Block a previously accepted format','Require incompatible state format',
     'Drop legacy protocol compatibility','Reject calls to installed modules','Change persistent memory layout without migration',
     'Remove previously supported interfaces','Disallow existing data layouts']
    for i,line in enumerate(neutral+breaking):
        for j,(k,c) in enumerate([('functions',40000),('custom sections',12),('total exports',1800),('globals',700)]):
            failure=j==3 and i%3==0
            hit=j==i%4 or j==2 and i%3==0
            fact=k+' capped at '+str(c) if hit else 'no new conflict'
            risk=hit or line in breaking
            tag='1 1 1' if risk else '2 2 2' if failure else '0 0 0'
            yield tag,'Change: '+line+'. Compatibility: '+fact+'.',f'Rollout {2000*((i+j)%5+1)} bp. Earlier subnet actions: {(3*i+j)%32} executed, {int(failure)} failed.'
