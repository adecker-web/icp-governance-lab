"""Reconstruct inputs through each filing, excluding decisions on that filing and later disclosures."""
from sources import raw,save,limits,stages,elections
import re,json
keys=['globals','functions','custom sections','exported functions','total exports','export name bytes']
profiles=[1000,50000,16,1000,2048,20000]
groups=[['limit ','restrict ','disallow','incompatible','breaking change','reject ','enforce '],
        ['validat','disable','deprecat','enable ','migration','wasm','remove '],['execution','core protocol']]
def note(v,cut):
    k,x=elections[v]
    assert x['executed_timestamp_seconds']<cut
    s=x['summary'][:26000]
    parent=re.search(r'based on changes since .*?internetcomputer.org/release/([0-9a-f]{40})',s)
    best='';level=0
    for a in s.splitlines():
        if not a.startswith('* ['):continue
        y=a.partition(') ')[2].partition(' ([')[0][:138].strip()
        priority=4 if 'revert ' in y.lower() else next((3-j for j,g in enumerate(groups) if any(t in y.lower() for t in g)),0)
        if priority>level:best=y;level=priority
    return (k,parent[1] if parent else '',best or 'Routine release changes',level)
rows=[]
for i in stages:
    x=raw[i];cut=x['proposal_timestamp_seconds'];p=x['payload']
    a=p['old_replica_version_id'];b=p['new_replica_version_id']
    e,parent,line,priority=note(b,cut);ref=e
    if parent!=a and parent in elections and elections[parent][1]['executed_timestamp_seconds']<cut:
        other,_,extra,rank=note(parent,cut)
        if rank>priority:ref,line=other,extra
    sub=[s for s in raw.values() if s['self_describing_action']['type_name']=='Deploy GuestOS To All Subnet Nodes' and s['payload'].get('replica_version_id')==b and 0<(s['executed_timestamp_seconds'] or s['failed_timestamp_seconds'] or 0)<cut and s['proposal_timestamp_seconds']>cut-14*86400]
    failed=sum(bool(s['failed_timestamp_seconds']) for s in sub)
    bp=round(float(p['deployment_progress'])*10000)
    hits=[(k,c) for k,(o,c,m) in enumerate(zip(limits[a]['caps'],limits[b]['caps'],profiles)) if 0<c<m and (o>=m or (not o and k==4))]
    flag=keys[hits[0][0]]+' capped at '+str(hits[0][1]) if hits else 'no new conflict'
    prompt='Change: '+line+'. Compatibility: '+flag+'.'
    context='Rollout '+str(bp)+' bp. Earlier subnet actions: '+str(len(sub)-failed)+' executed, '+str(failed)+' failed.'
    rows.append(dict(id=i,old=a,next=b,bp=bp,filed=cut,election=e,ref=ref,line=line,passed=len(sub)-failed,failed=failed,prompt=prompt,context=context))
save('packets',rows)
print(len(rows),'packets')
for v in dict.fromkeys(r['next'] for r in rows):
    x=next(r for r in rows if r['next']==v)
    print(x['id'],x['prompt'][:160])
