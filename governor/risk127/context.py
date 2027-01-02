"""Project timing for historical replay and bind a narrow policy rubric to five motions."""
from collect import archive,save,read,wire,digest,project,Path,json,sys
rows=archive('--cached' in sys.argv)
book=project(rows)
assert book==json.loads(Path('risk127/records.json').read_text())
by={r['proposal_id']:r for r in rows}
timeline=[]
for c in book['cases']:
 p=by[c['id']]
 timeline.append([c['id'],int(p['proposal_timestamp_seconds']),int(p['executed_timestamp_seconds'] or 0)])
# Each tuple is (text required in the source, fields, alternative, description).
rubric={
 143190:(['42 subnets and 612 nodes'],[42,612],[42,613],'Topology target of 42 subnets and 612 nodes'),
 143662:(['until that disclosure','pause the swap or restrict','prominent warning'],['request','warning'],['automatic','restriction'],'Request for disclosures and protective action on DOXA'),
 143915:(['delulu for delulu'],None,['install'],'Game description with no verified implementation instruction'),
 144151:(['withdrawals open for three months','claimed for twelve months','separate NNS proposal'],[3,12],[12,3],'Three months for withdrawal and twelve months for later claims'),
 144944:(['24 months from the end'],[24],[25],'Gen1 provider renewal for 24 months')
}
motions=[]
for m in book['motions']:
 p=by[m['id']]
 terms,expected,changed,description=rubric[m['id']]
 text=' '.join((p['summary']+' '+p['payload']['motion_text']).lower().split())
 assert all(k.lower() in text for k in terms)
 motions.append(dict(**m,terms=terms,expected=expected,changed=changed,description=description))
ctx=dict(motions=motions,timeline=timeline)
save('context',ctx)
print(len(timeline),len(motions),'missing execution',sum(not u for _,_,u in timeline))
if '--verify' in sys.argv:assert ctx==json.loads(Path('risk127/context.json').read_text())
