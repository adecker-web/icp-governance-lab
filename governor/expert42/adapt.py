"""Experimental remedial readout. Keep both failed tests and deployed code unchanged."""
from fit import src,read,out,save,sha,np,forward,ridge
from families import previous
from predict import heads
import sys
def questions(file):
    return [(int(g),t) for row in (src/file).read_text().strip().splitlines() for g,a,b in [row.split('|')] for t in [a,b]]
def embed(rows):
    x=np.frombuffer(forward([(0,t) for _,t in rows]),dtype='<f4').reshape(-1,576)
    return np.clip(x*256,-32767,32767).astype('<i2')
def learn():
    # Reuse two retired sets only. Never consult the new exam.
    base=np.frombuffer((out/'features.bin').read_bytes(),dtype='<i2').reshape(48,576)
    pairs=np.frombuffer((out/'contrast.bin').read_bytes(),dtype='<i2').reshape(48,576)
    assert sha(base.tobytes())==read('features')[0] and sha(pairs.tobytes())==read('contrast-hash')[0]
    y=[2*k['yes']-1 for k in read('key')]+[1,-1]*24
    x=np.vstack([base,pairs]).astype('float64')/256
    # Center each intent pair together as two extra training constraints. This amplifies
    # the contribution of requested actions compared with their shared subject matter.
    diff=(x[48::2]-x[49::2])/2
    center=x.mean(0)
    z=np.vstack([x,center+diff,center-diff])
    v=ridge(z,np.r_[y,np.ones(24),-np.ones(24)],.06)
    save('intent',[np.rint(v*30000/np.abs(v).max()).astype(int).tolist()])
def test():
    questions2=questions('transfer.txt')
    known={r['text'].lower() for r in read('cases')+read('contrast')+previous('cases')}
    assert len(questions2)==48 and not known.intersection(t.lower() for g,t in questions2)
    v=embed(questions2)
    (out/'transfer.bin').write_bytes(v.tobytes())
    z=v.astype('int64')
    old,new=np.array([previous('governor')[0],read('intent')[0]],dtype='int64')
    def score(w):return z@w[:576]+256*w[576]
    before,after=map(score,(old,new))
    bits=np.stack([z[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*w[-1]>0 for k,w in enumerate(heads().astype('int64'))],axis=1)
    save('transfer',[dict(team=g,text=t,before=int(before[i]),after=int(after[i]),bits=np.packbits(bits[i],bitorder='little').tobytes().hex()) for i,(g,t) in enumerate(questions2)])
    save('transfer-hash',[sha(v.tobytes())])
if __name__=='__main__':
    if sys.argv[1:]==['--test']:test()
    else:learn()
