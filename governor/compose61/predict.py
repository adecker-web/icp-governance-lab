"""Run the frozen readers without access to link, command or edit answers."""
from encode import src,out,prior,items,save,sha
from base64 import b64encode,b64decode
import runpy,json
predict=runpy.run_path('compose61/build.py')['predict']
manifest=json.loads((src/'manifest.json').read_bytes())
checkpoint=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
assert manifest['model']==sha(checkpoint) and manifest['base']==prior['model']
assert sha((src/'language.json').read_bytes())==manifest['language']
arms={'previous':{}}
features={}
for part in ['train','fresh']:
    # The two last Phase 60 test blocks and the new practice bank are
    # contiguous in the training tensor. Both are now practice material.
    start=288 if part=='train' else 0
    seq=items(part)[start:]
    inputs=(out/(part+'.bin')).read_bytes()[4060*start:]
    features[part]=sha(inputs)
    old=json.loads((out/(part+'-base.json')).read_bytes())
    arms['previous'].update({s:old[s] for s,t in seq if t<2})
    for k,h in manifest['arms'].items():
        m=(out/(k+'.bin')).read_bytes()
        assert sha(m)==h
        if k=='native':assert m==checkpoint
        arms.setdefault(k,{}).update(predict(k,m,inputs,seq))
    if part=='fresh':
        ids=[next(i for i,(_,t) in enumerate(seq) if t==slot) for slot in [0,1,2]]
        save('sample.json',{seq[i][0]:b64encode(inputs[4060*i:4060*(i+1)]).decode() for i in ids})
print('Frozen predictions',save('predictions.json',dict(arms=arms,features=features,model=manifest['model'])))
