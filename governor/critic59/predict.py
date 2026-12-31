"""Run the four predeclared readers and the two separate critics without test feedback."""
import json, base64, runpy, sys
from encode import src, out, sha, instances, save, prior
classify=runpy.run_path('critic59/build.py')['classify']
manifest=json.loads((src/'manifest.json').read_bytes())
assert sha((src/'language.json').read_bytes())==manifest['language']
assert prior['model']==manifest['base']
assert sys.argv[1:] in ([],['--stress'])
split='stress' if '--stress' in sys.argv else 'held'
prefix='stress-' if split=='stress' else ''
seq=instances(split)
blob=(out/(split+'.bin')).read_bytes()
previous=json.loads((out/(prefix+'previous.json')).read_bytes())
assert sorted(previous)==[s for s,t in seq]
arms={'previous':previous}
controls={}
for name,h in manifest['arms'].items():
    model=(out/(name+'.bin')).read_bytes()
    if name=='native':
        assert model==base64.b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert sha(model)==h
    ranks=classify(name,model,blob,seq)
    arms[name]={s:v[0] for (s,_),v in zip(seq,ranks,strict=True)}
    for i,critic in enumerate(['words','letters'],1):
        current={s:v[i] for (s,_),v in zip(seq,ranks,strict=True)}
        assert controls.setdefault(critic,current)==current
arms.update(controls)
print('Frozen outputs',save(prefix+'predictions.json',dict(arms=arms,model=manifest['model'],features=sha(blob))))
