"""Post-training ternary diagnostic. Preserve the Q4 runtime for a paired comparison."""
from pathlib import Path
import hashlib, json, math, struct, subprocess, os
import numpy as np

if not __debug__:
    raise RuntimeError('Enable assertions')
D=Path('build/101/decoder')
def load(f):
    return json.loads(Path(f+'.json').read_bytes())
def digest(b):
    return hashlib.sha256(b).hexdigest()
w=(D/'frozen.bin').read_bytes()
assert digest(w)==load('select88/basis')['root']
# Each group has one float32 scale and 32 trits in eight bytes, little lanes first.
source=memoryview(w)
packed=bytearray()
restored=bytearray()
offset=nonzero=count=0
def copy(n):
    global offset
    packed.extend(source[offset:offset+n])
    restored.extend(source[offset:offset+n])
    offset+=n
def convert(n):
    global offset,count,nonzero
    assert n%32==0
    for a in range(0,n//32,32768):
        k=min(32768,n//32-a)
        raw=np.frombuffer(source,'u1',k*20,offset).reshape(k,20)
        offset+=k*20
        q=raw[:,4:]
        weights=np.column_stack([q&15,q>>4]).astype('i2')-8
        mag=np.abs(weights)
        mask=320*mag>7*mag.sum(axis=1,keepdims=True)
        count+=k*32
        nonzero+=int(mask.sum())
        mean=(mask*mag).sum(axis=1)/np.maximum(mask.sum(axis=1),1)
        scale=(raw[:,:4].copy().view('<f4').ravel()*mean).astype('<f4')
        assert np.isfinite(scale).all()
        signs=(mask*np.sign(weights)).astype('i1')
        code=(signs+1).astype('u1')
        byte=code[:,0::4]+(code[:,1::4]<<2)+(code[:,2::4]<<4)+(code[:,3::4]<<6)
        encoded=np.column_stack([scale.view('u1').reshape(k,4),byte]).tobytes()
        packed.extend(encoded)
        # Expand the actual packed bytes, then use the original SSE kernels.
        data=np.frombuffer(encoded,'u1').reshape(k,12)
        unpack=((data[:,4:,None]>>np.array([0,2,4,6],dtype='u1'))&3).reshape(k,32)
        assert np.array_equal(unpack,code)
        lanes=unpack+7
        restored.extend(np.column_stack([data[:,:4],lanes[:,:16]+(lanes[:,16:]<<4)]).tobytes())

convert(49152*576)
for _ in range(30):
    copy(2*576*4)
    convert(576*(2*576+2*192+3*1536))
copy(576*4)
assert count+61*576==134515008 and offset==len(w)==len(restored)
(D/'packed.bin').write_bytes(packed)
(D/'tri.bin').write_bytes(restored)
(D/'tri.S').write_text(Path('specialist/weights.S').read_text().replace('build/p5/q4.bin',str(D/'tri.bin')))
subprocess.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5',
                'select88/encode.cpp',D/'tri.S','-o',D/'tri'],check=True)
docs={v['id']:v for v in load('forecast87/notes')['list']}
src=load('bounded100/input')
ids=[v['id'] for v in src['fresh']+src['replay']]
assert len(set(ids))==len(ids)==25
stream=('\n'.join(docs[i]['text'] for i in ids)+'\n').encode('ascii')
raw=subprocess.check_output([D/'tri'],input=stream,env={**os.environ,'OMP_NUM_THREADS':'4'})
assert len(raw)==len(ids)*578*4
scores=[]
for j,i in enumerate(ids):
    a,b=struct.unpack_from('<ff',raw,j*578*4)
    assert math.isfinite(a) and math.isfinite(b)
    scores.append([i,round(10000/(1+math.exp(b-a)))])
model=dict(base=digest(w),packed=digest(packed),expanded=digest(restored),values=count,nonzero=nonzero,
           q4Bytes=len(w),packedBytes=len(packed),runtimeBytes=len(restored),scores=scores)
Path('build/101/ternary.json').write_text(json.dumps(model,separators=(',',':'))+'\n')
print(model)
