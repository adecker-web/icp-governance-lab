"""Use the certified Gen 2 transformer for the topic kernel. No labels enter the encoder."""
import csv,sys,json,hashlib,subprocess as sp
from datetime import datetime,timezone
from pathlib import Path
from bisect import bisect_right
import numpy as np
src,out=Path('forecast63'),Path('build/63')
out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def put(name,data):
    if isinstance(data,str):data=data.encode()
    else:data=(json.dumps(data,separators=(',',':'),sort_keys=True)+'\n').encode()
    if (src/name).exists():assert (src/name).read_bytes()==data,name
    (out/name).write_bytes(data)
    return sha(data)
def load():
    retained=json.loads((src/'retained.json').read_bytes())
    names={};codes={}
    with (src/'filings.csv').open() as f:
        rows={int(x['id']):(int(x['filed']),x['topic']) for x in csv.DictReader(f)}
    for i,t,k in retained:
        time,s=rows[i]
        assert k!=1 and time==t and names.setdefault(k,s)==s and codes.setdefault(s,k)==k
    assert len(rows)==4260 and len({a[0] for a in retained})==len(retained)==699
    assert codes['TOPIC_APPLICATION_CANISTER_MANAGEMENT']==8 and codes['TOPIC_PROTOCOL_CANISTER_MANAGEMENT']==17
    data=[(t,i,codes[s]) for i,(t,s) in rows.items()]
    assert sorted(data)==data
    return names,data
def moment(month,day):return int(datetime(2026,month,day,19,tzinfo=timezone.utc).timestamp())
def training(data):
    samples=[]
    for at in range(moment(3,16),moment(9,24),86400):
        before=[r for r in data if r[0]<=at]
        for k in [0,1]:
            seq=[t for t,i,y in data if not k or y in [8,17]]
            n=bisect_right(seq,at)
            assert n>0
            age=at-seq[n-1]
            # Use no outcome after the end of this observation's window.
            hours=[6,24,72,168]
            wait=seq[n]-at if n<len(seq) and seq[n]<=at+604800 else 604801
            samples.append([k,int((at//86400+4)%7 in [0,6]),sum(age>h*3600 for h in hours[:3]),
                            before[-1][2],sum(wait>h*3600 for h in hours)])
    assert moment(9,23)+604800<moment(10,1)
    return samples
def encode(names):
    sys.path.insert(0,'gen51')
    import data
    from infer import install
    if '--restore' in sys.argv:install()
    assert data.sha(Path('build/51/gen2.bin').read_bytes())=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    ids=sorted(names)
    prompts=[dict(text='Last NNS topic is '+names[i][6:].replace('_',' ').lower()+'.',
                  context='Estimate time to the next '+label+' filing from governance history.')
             for label in ['public NNS','canister management'] for i in ids]
    x=data.extract('topics63','tuned',prompts)[:,:576].astype(np.float64)
    assert x.shape==(2*len(ids),576)
    sims=[]
    for a in np.split(x,2):
        a-=a.mean(axis=0)
        a/=np.sqrt((a*a).sum(axis=1))[:,None]
        w=np.full((19,19),3,dtype=int)
        w[np.ix_(ids,ids)]=np.clip(np.rint(3+2*a@a.T),1,5)
        assert all(w[i,i]==5 for i in ids) and w.min()<3
        sims.append(w.ravel().tolist())
    return sims,sha(Path('build/51/topics63.f32').read_bytes())
if __name__=='__main__':
    names,rows=load()
    pairs=training(rows)
    sims,hidden=encode(names)
    spec=dict(version=1,labels=names,examples=pairs,similarity=sims,hidden=hidden,
              decoder=json.loads(Path('gen51/manifest.json').read_bytes())['model'],
              history=sha((src/'filings.csv').read_bytes()),retained=sha((src/'retained.json').read_bytes()))
    tag=put('model.json',spec)
    put('Frozen.mo','// Generated from the frozen training split and Gen 2, without replay labels.\nmodule {\n  public let tag = "'+tag+'";\n  public let examples : [[Nat]] = '+json.dumps(pairs,separators=(',',':'))+';\n  public let similarity : [[Nat]] = '+json.dumps(sims,separators=(',',':'))+';\n};\n')
    print('Practice rows',len(pairs),'Model',tag)
