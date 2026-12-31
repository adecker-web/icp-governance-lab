"""Authored vocabulary and disjoint family audit. Order is for scoring only."""
import json,re,runpy
from pathlib import Path
previous=runpy.run_path('repair60/encode.py')
src,out=Path('compose61'),Path('build/61')
out.mkdir(parents=True,exist_ok=True)
# Permit, forbid, require, waive, if, unless, retain, remove, reverse, substitute.
practice=[
'''delegate to the auditor the authority to direct
recognize the power of the trustee to mandate
affirm that the registrar may initiate
give leave to demand
grant the auditor discretion to carry out
vest the clearing office with the right to demand
permit the officer to compel
give express permission to pursue
confirm the freedom of the custodian to order
deem it permissible to require
grant authority for the trustee to initiate
accept a resolution permitting
authorize the official to mandate
adopt a motion allowing
recognize a right to demand
give the registrar permission to request''',
'''withhold from the auditor the authority to direct
deny the power of the trustee to mandate
affirm that the registrar may not initiate
withhold leave to demand
forbid the auditor to carry out
vest the clearing office with no right to demand
prohibit the officer from compelling
revoke express permission to pursue
bar the custodian from ordering
deem it impermissible to require
deny authority for the trustee to initiate
reject any attempt at
forbid the official to mandate
adopt a motion prohibiting
refuse permission to demand
deny the registrar permission to request''',
'''impose a binding order to initiate
affirm that the trustee must mandate
order the registrar to authorize
compel the board to demand
adopt an order requiring
issue a ruling mandating
uphold the duty of the officer to compel
make the clearing office responsible for initiating
issue a mandate to arrange
oblige the custodian to order
confirm a binding requirement to authorize
pass a resolution compelling
retain a binding obligation to direct
give the committee orders to request
require the official to impose
mandate that the trustee arrange''',
'''repeal the binding order to initiate
affirm that the trustee need not mandate
withdraw the order for the registrar to authorize
cancel the mandate to demand
repeal an order requiring
revoke a ruling mandating
waive the duty of the officer to compel
release the clearing office from responsibility for initiating
repeal a mandate to arrange
free the custodian from the obligation to order
rescind a binding requirement to authorize
withdraw a resolution compelling
cancel a binding obligation to direct
remove the requirement to request
no longer require the official to impose
repeal the resolution that the trustee must arrange''',
'''if the inspector confirms that
upon written proof of the fact that
subject to verification by the trustees that
upon confirmation by the officer that
where records show that
on independent verification that
provided the controller determines that
when the inquiry concludes that
in the event of a ruling that
once the record shows that
where there is direct proof that
upon receipt of a certificate stating that
if the finding establishes that
on evidence from the agency that
when certification establishes that
upon a written finding that''',
'''unless the inspector confirms that
failing written proof of the fact that
failing verification by the officers that
failing confirmation by the officer that
except where records show that
failing independent verification that
unless the controller determines that
except when the inquiry concludes that
barring a ruling that
unless the central record shows that
absent direct proof that
failing receipt of a certificate stating that
except if the finding establishes that
in the absence of evidence from the agency that
except when certification establishes that
failing a written finding that''',
'''keep the current rule
preserve the existing provision
retain the instruction
leave the rule unchanged
maintain the present text
keep the directive as written
retain the current wording
preserve the original direction
leave the standing provision intact
keep the existing order
retain the rule as it stands
uphold the current provision
keep the instruction in force
preserve the standing rule
leave the operative text unchanged
maintain the instruction''',
'''remove the current rule
cancel the existing provision
withdraw the instruction
delete the rule
rescind the present text
cancel the directive in full
delete the current wording
revoke the original direction
strike the standing provision
remove the existing order
repeal the rule as it stands
cancel the current provision
withdraw the instruction in full
repeal the standing rule
remove the operative text
delete the instruction''',
'''reverse the current rule
invert the existing provision
reverse the instruction
apply the opposite rule
invert the present text
reverse the directive as written
invert the current wording
reverse the original direction
take the opposite of the standing provision
reverse the existing order
invert the rule as it stands
reverse the current provision
invert the instruction in force
reverse the standing rule
invert the operative text
apply the opposite instruction''',
'''replace the current rule with the alternative
use the proposed provision
adopt the alternative instruction
substitute the proposed rule
replace the present text
adopt the proposed directive
use the alternative wording
substitute the proposed direction
adopt the proposed provision
use the proposed order
replace the rule as it stands
adopt the alternative provision
switch to the proposed instruction
substitute the alternative rule
use the proposed text
replace the instruction''']
# In each held family the capitalized span below is reserved together, even
# when individual words appear in practice. Four different variants per family.
actions=['authorize','direct','arrange','demand']
agents=['auditor','officer','registrar','trustee']
objects=['rule','instruction','provision','directive']
families=[
 ['grant the {a} FULL DISCRETION to {v}','confirm the {a} MAY FREELY {v}',
  'give the {a} EXPLICIT WRITTEN AUTHORITY to {v}','recognize the {a} as ENTITLED TO {v}'],
 ['deny the {a} ANY AUTHORITY to {v}','rule that the {a} MAY UNDER NO CIRCUMSTANCES {v}',
  'prohibit the {a} from making ANY MOVE toward {ing}','declare it ABSOLUTELY FORBIDDEN for the {a} to {v}'],
 ['issue a COMPELLING DIRECTIVE to {v}','require the {a} WITHOUT EXCEPTION to {v}',
  'give the {a} a MANDATORY INSTRUCTION to {v}','declare the {a} DUTY BOUND BY LAW to {v}'],
 ['repeal a COMPELLING DIRECTIVE to {v}','release the {a} from EVERY DUTY to {v}',
  'rescind the MANDATORY INSTRUCTION to {v}','cancel the ORDER IMPOSED ON the {a} to {v}'],
 ['on RECEIPT OF TESTIMONY from the {a} that','if the {a} FINDS AS A FACT that',
  'upon a NOTARIZED STATEMENT by the {a} that','when the {a} SUPPLIES VERIFICATION that'],
 ['failing RECEIPT OF TESTIMONY from the {a} that','unless the {a} FINDS AS A FACT that',
  'absent a NOTARIZED STATEMENT by the {a} that','except when the {a} SUPPLIES VERIFICATION that'],
 ['keep the {o} INTACT THROUGHOUT','retain the {o} WITHOUT ALTERATION'],
 ['remove the {o} IN ITS ENTIRETY','strike the {o} FROM THE RECORD'],
 ['reverse the {o} IN SUBSTANCE','apply the INVERSE OF the {o}'],
 ['adopt the SUBSTITUTE VERSION of the {o}','replace the {o} with the NEW DRAFT']]
def make():
    seen=set()
    for group in [*previous['sets'](),*previous['prev']['corpus']().values(),*previous['prev']['stack']['old']['rows']()]:
        seen.update(group)
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer','active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    train=[g.splitlines() for g in practice]
    assert all(len(g)==16 for g in train)
    words=[s for g in train for s in g]
    assert len(set(words))==160 and seen.isdisjoint(words),seen.intersection(words)
    seen.update(words)
    held=[];markers=[]
    for g in families:
        group=[]
        for frame in g:
            cue=' '.join(w.lower() for w in frame.split() if w.isupper())
            assert cue and cue in frame.lower()
            assert not any(' '+cue+' ' in ' '+s+' ' for s in seen),cue
            markers.append(cue)
            for i in range(4):
                group.append(frame.lower().format(a=agents[i],o=objects[i],v=actions[i],
                          ing=['authorizing','directing','arranging','demanding'][i]))
        held.append(group)
    fresh=[s for g in held for s in g]
    assert len(set(fresh))==len(fresh)==128 and seen.isdisjoint(fresh)
    assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in words+fresh)
    return dict(practice=train,held=held,markers=sorted(set(markers)))
if __name__=='__main__':
    data=make()
    raw=(json.dumps(data,indent=2)+'\n').encode()
    if (src/'language.json').exists():assert raw==(src/'language.json').read_bytes()
    (out/'language.json').write_bytes(raw)
    print('Held families',len(data['markers']),'markers',data['markers'])
