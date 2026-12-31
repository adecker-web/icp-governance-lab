"""Freeze one prediction per phrase before calculating any test scores."""
from encode import src, out, save, sha, prior, instances
import json, base64, runpy
classify=runpy.run_path('repair60/build.py')['classify']
manifest=json.loads((src/'manifest.json').read_bytes())
assert prior['model']==manifest['base'] and sha((src/'language.json').read_bytes())==manifest['language']
arms={'previous':{}}
features={}
examples={}
for part in ['train','fresh']:
    seq=instances(part)
    n=192
    blob=(out/(part+'.bin')).read_bytes()[:n*22408]
    baseline=json.loads((out/(part+'-base.json')).read_bytes())
    arms['previous'].update({s:baseline[s] for s,_ in seq[:n]})
    features[part]=sha(blob)
    for name,h in manifest['arms'].items():
        model=(out/(name+'.bin')).read_bytes()
        if name=='native':
            assert model==base64.b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
        assert sha(model)==h
        arms.setdefault(name,{}).update(classify(name,model,blob,seq[:n]))
    if part=='fresh':
        for i in (0,96,next(j for j,(s,t) in enumerate(seq) if t)):
            examples[seq[i][0]]=base64.b64encode(blob[i*22408:(i+1)*22408]).decode()
assert all(len(v)==384 for v in arms.values())
print('Frozen outputs',save('predictions.json',dict(model=manifest['model'],arms=arms,features=features)))
print('Scoring sample',save('sample.json',examples))
