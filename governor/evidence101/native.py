"""Compare original archive encoder outputs under two scheduling orders."""
import hashlib,json,base64,os,struct,subprocess,math
from pathlib import Path
D=Path('build/101/decoder')
D.mkdir(parents=True,exist_ok=True)
if not __debug__:raise RuntimeError("Enable Python assertions")
def get(p):
    return json.loads(Path(p+'.json').read_bytes())
def h(b):
    return hashlib.sha256(b).hexdigest()
base=Path('build/p5/q4.bin').read_bytes()
assert h(base)=='bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285'
assert h(Path('build/p5/vocab.bin').read_bytes())=='cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33'
assert h(Path('build/p5/positions.hpp').read_bytes())=='60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5'
p=base64.b64decode(get('gen51/receipt')['checkpoint'],validate=True)
assert h(p)==get('gen51/manifest')['model']
frozen=base[:-2304]+p[:2304]
assert h(frozen)==get('select88/basis')['root']
(D/'frozen.bin').write_bytes(frozen)
(D/'weights.S').write_text(Path('specialist/weights.S').read_text().replace('build/p5/q4.bin',str(D/'frozen.bin')))
subprocess.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5',
 'select88/encode.cpp',D/'weights.S','-o',D/'native'],check=True)
notes={v['id']:v['text'] for v in get('forecast87/notes')['list']}
prob={i:p for i,p,*rest in get('select88/decoder')['probabilities']}
src=get('bounded100/input')
ids=[a['id'] for a in src['fresh']+src['replay']]
assert len(ids)==len(set(ids))==25
def encode(keys,threads):
    data=('\n'.join(notes[i] for i in keys)+'\n').encode('ascii')
    b=subprocess.check_output([D/'native'],input=data,env={**os.environ,'OMP_NUM_THREADS':str(threads)})
    size=578*4
    assert len(b)==len(keys)*size
    return {i:b[j*size:(j+1)*size] for j,i in enumerate(keys)}
print('frozen',h(frozen),flush=True)
rows=encode(ids,4)
assert rows==encode(ids[::-1],1)
out=[]
for i,row in rows.items():
    a,b=struct.unpack_from('<ff',row)
    assert round(10000/(1+math.exp(b-a)))==prob[i]
    out.append(dict(id=i,bytes=h(row),score=prob[i],logits=[a,b]))
    (D/(str(i)+'.bin')).write_bytes(row)
print(out,flush=True)
(D/'native.json').write_text(json.dumps(out,indent=2))
