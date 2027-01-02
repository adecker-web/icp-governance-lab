"""Rebuild the unlabelled hidden states and the two frozen six-token projections."""
import base64
import hashlib
import json
import os
from pathlib import Path
import subprocess as sp
import numpy as np

out = Path('build/126')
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
prompts = json.loads(sp.check_output(['node','--input-type=module','-e',
    "import {prompts} from './scale126/inputs.mjs';console.log(JSON.stringify(prompts))"]))
assert all('\n' not in p for p in prompts)
print('Unique prompts',len(prompts),flush=True)
raw = sp.check_output([out/'encode'],input=('\n'.join(prompts)+'\n').encode())
ids,counts,features = raw.split(b'\n',2)
tokens = [int(n) for n in ids.split()]
sizes = [int(n) for n in counts.split()]
assert len(set(tokens)) == len(tokens) == 6 and len(sizes)==len(prompts)
assert len(features)==len(prompts)*2304 and np.isfinite(np.frombuffer(features,dtype='<f4')).all()
four = b''.join(body[i*360:(i+1)*360] for i in tokens)
path = Path('build/smol/model.safetensors')
if not path.exists():
    path = out/'model.safetensors'
assert sha(path.read_bytes())=='5af571cbf074e6d21a03528d2330792e532ca608f24ac70a143f6b369968ab8c'
with path.open('rb') as f:
    t = json.loads(f.read(int.from_bytes(f.read(8),'little')))['model.embed_tokens.weight']
    assert t['dtype']=='BF16' and t['shape'][1]==576
    w = np.memmap(path,dtype='<u2',mode='r',offset=f.tell()+t['data_offsets'][0],shape=tuple(t['shape']))
    x = (w[tokens].astype('<u4')<<16).view('<f4').reshape(-1,32)
scales = np.abs(x).max(1)/np.float32(127)
assert (scales>0).all()
codes = np.rint(x/scales[:,None]).astype('i1')
eight = b''.join(s.tobytes()+c.tobytes() for s,c in zip(scales,codes))
record = dict(model=sha(tuned),tokens=tokens,counts=sizes,q4=b64(four),q8=b64(eight),
              prompts=[sha(p.encode()) for p in prompts],x=b64(features))
(out/'features.json').write_text(json.dumps(record,separators=(',',':'))+'\n')
print('Frozen features',tokens,'max tokens',max(sizes),sha(features))
