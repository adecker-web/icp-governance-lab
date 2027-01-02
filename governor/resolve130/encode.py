"""Encode notes and code evidence separately with the same frozen model."""
import base64
import hashlib
import json
import os
from pathlib import Path
import subprocess as sp
import numpy as np

out = Path('build/130')
out.mkdir(parents=True, exist_ok=True)
b64 = lambda a: base64.b64encode(a).decode()
sha = lambda b: hashlib.sha256(b).hexdigest()
sp.run(['node', 'gen51/receipt.mjs'], check=True)
blob = base64.b64decode(json.loads(Path('gen51/receipt.json').read_text())['checkpoint'], validate=True)
assert sha(blob) == json.loads(Path('gen51/manifest.json').read_text())['model']
body = Path('build/p5/q4.bin').read_bytes()
assert sha(body) == 'bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285'
assert sha(Path('build/p5/vocab.bin').read_bytes()) == 'cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33'
assert sha(Path('build/p5/positions.hpp').read_bytes()) == '60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5'
tuned = body[:-2304] + blob[:2304]
assert sha(tuned) == json.loads(Path('select88/basis.json').read_text())['root']
(out/'gen2.bin').write_bytes(tuned)
asm = Path('specialist/weights.S').read_text().replace('build/p5/q4.bin',str(out/'gen2.bin'))
(out/'tuned.S').write_text(asm)
cxx = os.environ.get('CXX','g++')
sp.run([cxx,'-std=c++20','-ffp-contract=off','-msse4.1','-O3','-fopenmp','-I','specialist','-I','build/p5',
        'scale126/encode.cpp',out/'tuned.S','-o',out/'encode'],check=True)
for d in (0,1):
    prompts=json.loads(sp.check_output(['node','--input-type=module','-e',
        "import {prompts} from './resolve130/inputs.mjs';console.log(JSON.stringify(prompts("+str(d)+")))"]))
    assert all('\n' not in p for p in prompts)
    print('Unique prompts',d,len(prompts),flush=True)
    # Keep each input on one line for the inherited encoder.
    raw=sp.check_output([out/'encode'],input=('\n'.join(prompts)+'\n').encode())
    ids,counts,features=raw.split(b'\n',2)
    sizes=[int(n) for n in counts.split()]
    assert len(sizes)==len(prompts) and len(features)==len(prompts)*2304
    vectors=np.frombuffer(features,dtype='<f4').reshape((len(prompts),576))
    assert np.isfinite(vectors).all()
    # Unit vectors downstream are invariant to a positive per-row scale.
    scale=np.max(np.abs(vectors),axis=1,keepdims=True)
    assert np.min(scale)>0
    compact=np.rint(vectors/scale*127).astype('i1').tobytes()
    record=dict(model=sha(tuned),counts=sizes,prompts=[sha(p.encode()) for p in prompts],
                raw=sha(features),x=b64(compact))
    (out/('states'+str(d)+'.json')).write_text(json.dumps(record,separators=(',',':'))+'\n')
    print('Domain',d,max(sizes),'maximum tokens',sha(features),flush=True)
