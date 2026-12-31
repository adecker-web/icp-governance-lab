"""Additional adversarial check after seeing the primary score. Never combine it with the primary test."""
from fit import P,src,out,read,save,forward,np,sha
from families import classify,previous
from predict import heads
tests=[(int(g),s) for row in (src/'pairs.txt').read_text().splitlines() for g,a,b in [row.split('|')] for s in [a,b]]
assert len(tests)==48 and len(set(tests))==48
train=read('review-training')
opinions=classify([[(y,t) for j,y,t in train if i==j] for i in range(3)],[t for _,t in tests],2)
h=np.frombuffer(forward([(0,t) for _,t in tests]),dtype='<f4').reshape(-1,576)
v=np.clip(h*256,-32767,32767).astype('<i2')
(out/'contrast.bin').write_bytes(v.tobytes())
z=v.astype('int64')
g=np.array(previous('governor')[0],dtype='int64')
s=z@g[:576]+256*g[-1]
bits=np.stack([z[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*w[-1]>0 for k,w in enumerate(heads().astype('int64'))],axis=1)
save('contrast',[dict(team=j,text=t,score=int(s[i]),bits=np.packbits(bits[i],bitorder='little').tobytes().hex(),votes=opinions[i]) for i,(j,t) in enumerate(tests)])
save('contrast-hash',[sha(v.tobytes())])
