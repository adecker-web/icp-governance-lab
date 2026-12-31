"""Fit two small readouts on the SSGI Training Lab decoder. No test label enters prediction."""
from attest import keep
from check import src,out,require,P,sha,json
import sys,base64
sys.path.insert(0,'expert42')
from fit import forward,ridge,np
from predict import heads
f=json.loads((out/'formal.json').read_text())
def example(t,j,text,held):
    if t<6:
        limit=[12000,1879170,9000,6000,6000,1][t]
        slot=([10,13,2,4,14,17] if held else [0,1,6,7,8,9,12,15])[j]
        value=[1,limit,limit+1,2,limit+2,*range(3,14)][slot//2]
        proof=t if t<5 or j%2==0 else 6
        record=dict(kind=proof,slot=slot,amount=value,spent=slot%2)
        detail=f' Amount {value}. Ticket already used: {slot%2}.'
    else:
        valid=j%2==0
        ref=f['upstream'][t-6]
        scope='bounded' if valid or j%4==3 else 'unbounded'
        model=ref['model'] if valid or j%4==1 else f['upstream'][1-(t-6)]['model']
        record=dict(kind=t+1,model=model,scope=scope)
        detail=' '+scope+' scope. Record '+model[:8]+'.'
    return dict(text=text,detail=detail,request=record)
def examples(name,n,held):
    groups=[l.split('|') for l in (src/name).read_text().splitlines()]
    require(len(groups)==8 and all(len(g)==n for g in groups),'Missing topic')
    return [(k,example(k,j,t,held)) for k,group in enumerate(groups) for j,t in enumerate(group)]
def evidence(k,q):
    a=q['request']
    if k<6:
        return int(f['lean']['decisions'][a['kind']*32+a['slot']])
    return int(a['model']==f['upstream'][k-6]['model'] and a['scope']=='bounded')
train=examples('topics.txt',8,False)
test=examples('exam.txt',6,True)
rows=train+test
require(len({q['text'].lower() for _,q in rows})==112,'Duplicate wording')
# The paired heads see identical words and fields. The department replay separately uses just the text.
texts=[q['text']+q['detail'] for _,q in rows]+[q['text'] for _,q in test]
raw=forward([(0,t) for t in texts])
x=np.frombuffer(raw,dtype='<f4').reshape(len(texts),576)
require(np.isfinite(x).all(),'Nonfinite embedding')
z=np.clip(x*256,-32767,32767).astype('<i2')
n=len(train)
topic=np.asarray([i for i,q in train])
labels=np.array([1.0 if evidence(k,q) else -1.0 for k,q in train])
a=z[:n].astype('float64')/256
tr=np.stack([ridge(a,(topic==i).astype('float64'),.025) for i in range(8)])
direct=ridge(a,labels,.025)
def pack(w):return np.rint(w*30000/np.max(np.abs(w))).astype('<i2')
v=np.vstack([pack(tr),pack(direct)])
h=z[n:n+48]
ref=z[-48:]
(out/'lab.bin').write_bytes(ref.tobytes())
(out/'readouts.bin').write_bytes(v.tobytes())
(out/'exam.bin').write_bytes(h.tobytes())
scores=h.astype('int64')@v[:,:576].T+v[:,576].astype('int64')*256
b=ref.astype('int64')
bits=np.stack([b[:,(73*np.arange(192)+113*k)%576]@w[:192]+256*w[-1]>0 for k,w in enumerate(heads().astype('int64'))],axis=1)
votes=np.packbits(bits,axis=1,bitorder='little')
# A held-out record's policy type is supplied by the caller, outside both heads.
# Keys below are only used by the scorer, never for fitting the weights.
result=[]
for i,(t,q) in enumerate(test):
    result.append(dict(id=f'Q{i+1:02}',**q,scores=scores[i].tolist(),bits=votes[i].tobytes().hex()))
keep('trial.json',dict(trained=n,readouts=sha(v.tobytes()),features=sha(h.tobytes()),departments=sha(ref.tobytes()),
  formal=sha((out/'formal.json').read_bytes()),rows=result))
keep('weights.json',dict(shape=[9,577],format='int16-le',model=base64.b64encode(v.tobytes()).decode()))
print('Computed 48 predictions and 24576 advisory votes')
