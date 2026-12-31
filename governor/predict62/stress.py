"""Supplemental transfer only. Import the fixed extractors without altering their inputs."""
import runpy
from encode import src,out,prior,make,prefix,save,sha
from pathlib import Path
from base64 import b64decode
import json,re,sys,struct,subprocess as sp
frames=[
 ['the {a} is hereby permitted to {v}','record that the {a} may {v}',
  'the {a} has the option to {v}','despite objections grant the {a} permission to {v}'],
 ['the {a} is hereby forbidden to {v}','record that the {a} may not {v}',
  'the {a} is under a strict ban on {ing}','despite objections forbid the {a} to {v}'],
 ['the {a} is hereby required to {v}','record that the {a} must {v}',
  'the {a} has the obligation to {v}','despite objections require the {a} to {v}'],
 ['the {a} is hereby excused from the duty to {v}','record that the {a} need not {v}',
  'the {a} no longer has the obligation to {v}','despite objections waive the duty of the {a} to {v}'],
 ['when the {a} reports that it is true that','on a finding by the {a} that it is the case that',
  'if the {a} confirms the truth of the statement that','upon a ruling by the {a} that'],
 ['when the {a} reports that it is false that','on a finding by the {a} that it is not the case that',
  'if the {a} confirms the falsity of the statement that','unless there is a ruling by the {a} that'],
 ['as to the {o} retain the present wording','the existing {o} shall stand'],
 ['as to the {o} delete the present wording','the existing {o} shall be repealed'],
 ['as to the {o} reverse the present meaning','the existing {o} shall have the opposite effect'],
 ['as to the {o} adopt the proposed alternative','the existing {o} shall be replaced by the alternative']]
def bank():
    actors=['auditor','officer','registrar','trustee']
    verbs=['arrange','direct','authorize','demand']
    ing=['arranging','directing','authorizing','demanding']
    objects=['rule','provision','instruction','directive']
    groups=[[f.format(a=actors[i],v=verbs[i],ing=ing[i],o=objects[i]) for f in group for i in range(4)] for group in frames]
    terms=[s for g in groups for s in g]
    assert len(set(terms))==len(terms)==128 and list(map(len,groups))==[16]*6+[8]*4
    assert all(re.fullmatch('[a-z]+( [a-z]+)*',s) and len(s)<=72 for s in terms)
    old=prior['previous']
    seen=set()
    for g in [*old['sets'](),*old['prev']['corpus']().values(),*old['prev']['stack']['old']['rows']()]:
        seen.update(g)
    for path in ['semantics54/training','semantics54/primary','semantics54/transfer','active55/pool','active55/related','active55/distant']:
        seen.update(' '.join(s.lower().split()) for v in json.loads(Path(path+'.json').read_bytes()).values() for s in v)
    for name in ['practice','held']:
        seen.update(prior['words'](name))
        seen.update(s for g in make()[name] for s in g)
    assert seen.isdisjoint(terms),seen.intersection(terms)
    save('stress.json',groups)
    return groups
def evaluate(groups):
    assert (src/'stress.json').exists()
    seq=sorted((s,0 if y<4 else 1 if y<6 else 2) for y,g in enumerate(groups) for s in g)
    path=out/'encode-stress'
    path.mkdir(exist_ok=True)
    def write(name,x):
        if not isinstance(x,bytes):x=json.dumps(x).encode()
        (path/name).write_bytes(x)
        return sha(x)
    run=prior['extract']
    run.__globals__.update(items=lambda _:seq,out=path,save=write)
    run('fresh')
    data=(path/'fresh.bin').read_bytes()
    assert len(data)==4060*128
    raw=b''.join(data[i*4060:(i+1)*4060]+prefix(s) for i,(s,t) in enumerate(seq))
    assert all(struct.unpack_from('<i',raw,5084*i)[0]==t for i,(s,t) in enumerate(seq))
    model=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert sha(model)==json.loads((src/'manifest.json').read_bytes())['model']
    logits=runpy.run_path('predict62/build.py')['logits']
    save('stress.bin',raw)
    save('stress-margins.json',[[s,t,a.tolist()] for (s,t),a in zip(seq,logits(model,raw),strict=True)])
    sp.run(['node',src/'stress.mjs','extract'],check=True)
if __name__=='__main__':
    groups=bank()
    if sys.argv[1:]!=['bank']:evaluate(groups)
