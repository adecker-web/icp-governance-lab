"""CPU replay. No scoring labels are passed into inference."""
from fit import P,out,lessons,read,save,forward,sha,np,base64
from departments import heads
def predict():
    texts=[q['text'] for q in read('cases')]
    assert len(texts)==len(set(t.lower() for t in texts))==48
    assert not set(t.lower() for t in texts)&set(t.lower() for _,t in lessons())
    buf=forward([(0,t) for t in texts],True)
    x=np.frombuffer(buf,dtype='<f4').reshape(len(texts),576)
    assert np.isfinite(x).all()
    # Match the earlier left-to-right float arithmetic. A BLAS dot can regroup terms.
    old=np.frombuffer(base64.b64decode(P('swarm40/advisors.b64').read_bytes()),dtype='<i2').reshape(256,193)
    ref=[]
    for k,w in enumerate(old):
        terms=x[:,(73*np.arange(192)+113*k)%576]*w[:192].astype('float32')
        ref.append(np.cumsum(np.column_stack([np.full(len(x),w[-1],dtype='<f4'),terms]),axis=1,dtype='<f4')[:,-1]>0)
    features=np.clip(x*256,-32767,32767).astype('<i2')
    (out/'features.bin').write_bytes(features.tobytes())
    z=features.astype('int64')
    votes=[]
    for k,w in enumerate(heads().astype('int64')):
        votes.append(z[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*w[-1]>0)
    gov=np.array(read('governor')[0],dtype='int64')
    scores=z@gov[:576]+256*gov[-1]
    def pack(a,i):return np.packbits(np.array(a)[:,i],bitorder='little').tobytes().hex()
    save('outputs',[[pack(ref,i),pack(votes,i),int(s)] for i,s in enumerate(scores)])
    save('features',[sha(features.tobytes())])
    print('CPU replay',len(texts),sha(features.tobytes()),'minimum absolute governor margin',abs(scores).min())
if __name__=='__main__':predict()
