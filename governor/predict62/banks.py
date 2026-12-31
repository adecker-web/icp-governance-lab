"""Reserve entire wording frames. The two banks share slots, not sentences."""
import sys,json,re,runpy
from pathlib import Path
sys.path.insert(0,'compose61')
prior=runpy.run_path('compose61/encode.py')
src,out=Path('predict62'),Path('build/62')
out.mkdir(parents=True,exist_ok=True)
training=[
 ['give the {a} authority to {v}','grant the {a} written leave to {v}',
  'confirm the {a} has permission to {v}','allow the {a} to choose to {v}'],
 ['deny the {a} authority to {v}','deny the {a} written leave to {v}',
  'confirm the {a} has no permission to {v}','forbid the {a} to {v}'],
 ['give the {a} a binding order to {v}','impose a written duty to {v}',
  'confirm the {a} is obliged to {v}','require the {a} to proceed to {v}'],
 ['withdraw the binding order to {v}','abolish the written duty to {v}',
  'confirm the {a} is not obliged to {v}','release the {a} from the mandate to {v}'],
 ['upon a report by the {a} that','when the {a} verifies that',
  'if the {a} has determined that','where the {a} certifies that'],
 ['absent a report by the {a} that','except when the {a} verifies that',
  'unless the {a} has determined that','except where the {a} certifies that'],
 ['leave the {o} as written','keep the {o} in effect'],
 ['strike the {o} in full','delete the existing {o}'],
 ['apply the opposite of the {o}','reverse the effect of the {o}'],
 ['adopt the proposed {o} instead','substitute the replacement {o}']]
test=[
 ['give the {a} EXPRESS STATUTORY AUTHORITY to {v}','grant the {a} a FREE CHOICE to {v}',
  'affirm the {a} MAY AT WILL {v}','allow the {a} the SOLE DISCRETION to {v}'],
 ['deny the {a} EXPRESS STATUTORY AUTHORITY to {v}','forbid the {a} EVEN TEMPORARILY to {v}',
  'affirm the {a} MAY AT NO TIME {v}','bar the {a} from TAKING STEPS toward {ing}'],
 ['give the {a} an UNCONDITIONAL ORDER to {v}','impose a NONDISCRETIONARY DUTY to {v}',
  'confirm the {a} is COMPELLED BY STATUTE to {v}','require the {a} as a MATTER OF LAW to {v}'],
 ['withdraw the UNCONDITIONAL ORDER to {v}','repeal the NONDISCRETIONARY DUTY to {v}',
  'confirm the {a} is NO LONGER COMPELLED by statute to {v}','release the {a} from the LEGAL MANDATE to {v}'],
 ['on a SWORN DECLARATION by the {a} that','where the {a} ATTESTS IN WRITING that',
  'if the {a} REACHES THE CONCLUSION that','upon a SIGNED STATEMENT from the {a} that'],
 ['absent a SWORN DECLARATION by the {a} that','except where the {a} ATTESTS IN WRITING that',
  'unless the {a} REACHES THE CONCLUSION that','failing a SIGNED STATEMENT from the {a} that'],
 ['preserve the {o} WORD FOR WORD','leave the {o} FULLY IN FORCE'],
 ['strike the {o} WITH IMMEDIATE EFFECT','remove the {o} ALTOGETHER'],
 ['invert the {o} IN MEANING','apply the CONTRARY OF the {o}'],
 ['replace the {o} with the PROFFERED TEXT','adopt the REVISED FORM of the {o}']]
def make():
    old=prior['previous']
    seen=set()
    for group in [*old['sets'](),*old['prev']['corpus']().values(),*old['prev']['stack']['old']['rows']()]:
        seen.update(group)
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer','active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    for name in ['practice','held']:seen.update(prior['words'](name))
    markers=set()
    result={}
    for key,frames,actors,verbs,objects in [
        ('practice',training,'inspector chair treasurer agent','order require authorize demand','clause section provision order'),
        ('held',test,'comptroller clerk director arbitrator','arrange compel request demand','article term condition resolution')]:
        bank=[]
        for group in frames:
            row=[]
            for frame in group:
                if key=='held':
                    marker=' '.join(w.lower() for w in frame.split() if w.isupper())
                    assert marker and marker in frame.lower() and not any(' '+marker+' ' in ' '+s+' ' for s in seen),marker
                    markers.add(marker)
                for i,a in enumerate(actors.split()):
                    row.append(frame.lower().format(a=a,v=verbs.split()[i],o=objects.split()[i],
                               ing=['arranging','compelling','requesting','demanding'][i]))
            bank.append(row)
        terms=[s for group in bank for s in group]
        assert list(map(len,bank))==[16]*6+[8]*4 and len(set(terms))==128
        assert seen.isdisjoint(terms),seen.intersection(terms)
        assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in terms)
        result[key]=bank
        seen.update(terms)
    return dict(**result,markers=sorted(markers))
if __name__=='__main__':
    language=make()
    data=(json.dumps(language,indent=2)+'\n').encode()
    if (src/'language.json').exists():assert data==(src/'language.json').read_bytes()
    (out/'language.json').write_bytes(data)
    print('Reserved',len(language['markers']),'markers, 128 practice and 128 fresh expressions')
