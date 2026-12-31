"""Use the Training Lab decoder and replay the separate investigation ballots."""
from domain import out,roles,prompt,pairs,sha,require
import sys
sys.path.insert(0,'expert42')
from fit import forward,np
from predict import heads

def extract():
    questions = [prompt(p) for p in roles]
    require(len(set(questions))==48 and max(map(len,questions))<180,'Invalid inputs')
    v = np.frombuffer(forward([(0,q) for q in questions]),dtype='<f4').reshape(48,576)
    require(np.isfinite(v).all(),'Nonfinite hidden state')
    h = np.clip(v*256,-32767,32767).astype('<i2')
    (out/'lab.bin').write_bytes(h.tobytes())
    print('48 role prompts on SmolLM2',sha(h.tobytes()),flush=True)

def features():
    h = np.frombuffer((out/'lab.bin').read_bytes(),dtype='<i2').reshape(48,576).astype('int64')
    bits = np.stack([h[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*w[-1]>0
                     for k,w in enumerate(heads().astype('int64'))],axis=1)
    ballots = [v.tobytes().hex() for v in np.packbits(bits,axis=1,bitorder='little')]
    return {p:h[roles.index(p)] for p in pairs},ballots
if __name__=='__main__':
    extract()
