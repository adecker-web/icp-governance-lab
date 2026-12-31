"""Discover reusable meanings from observed effects, with no phrase labels in the optimizer."""
import json,struct,subprocess as sp
from pathlib import Path
from hashlib import sha256
from functools import lru_cache
from encode import inputs,source,src,out

def save(name,data):
    if not isinstance(data,bytes):
        data=(json.dumps(data,sort_keys=True,separators=(',',':'))+'\n').encode()
    if (src/name).exists():assert (src/name).read_bytes()==data,name
    (out/name).write_bytes(data)
    return sha256(data).hexdigest()

# Command A and command B use the same connective. Each has two factual settings.
# Within a setting, bits denote grant, ban, obligation and waiver, in that order.
def code(a,b,c):
    effects=(1,2,5,8)
    return (effects[a]+256*effects[b])<<(4 if c==4 else 0)
codes={code(a,b,c):(a,b,c) for a in range(4) for b in range(4) for c in (4,5)}
tables=sorted(codes)
assert len(tables)==32

def plan():
    # Reuse the public search with the lower certificate enabled for this one family.
    body=Path('scope57/solver.cpp').read_text()
    assert body.count('n==62&&!emitted')==1
    (out/'solver.cpp').write_text(body.replace('n==62&&!emitted','n==32&&!emitted'))
    sp.run(['g++','-std=c++20','-O3',out/'solver.cpp','-o',out/'solver'],check=True)
    row=' '.join(map(str,tables))+'\n'
    n,d,moves,proof=sp.check_output([out/'solver'],text=True,input=row).split()
    assert int(n)==len(tables) and 1<int(d)<=16
    tree=dict(options=tables,depth=int(d),moves=moves)
    pos=0
    def decode(live,depth):
        nonlocal pos
        assert live and depth<=int(d)
        if len(live)==1:return next(iter(live))
        j=int(moves[pos],16)
        pos+=1
        return [j]+[decode({m:e+((m>>j&1)^bit) for m,e in live.items() if e+((m>>j&1)^bit)<=1},depth+1)
                   for bit in (0,1)]
    root=decode(dict.fromkeys(tables,0),0)
    assert pos==len(moves)
    # Independent failure proof. Re-evaluate every informative question, using
    # only the adverse answer stored in the certificate. One bit per question.
    allbits=(1<<32)-1
    columns=[sum(((m>>j)&1)<<i for i,m in enumerate(tables)) for j in range(16)]
    cursor=0
    branches=0
    @lru_cache(None)
    def reject(fresh,spent,t):
        nonlocal cursor,branches
        active=fresh|spent
        assert active.bit_count()>1 and not fresh&spent
        if (t+1)*fresh.bit_count()+spent.bit_count()>2**t:return
        assert t>0 and cursor+4<=len(proof)
        reply=int(proof[cursor:cursor+4],16)
        cursor+=4
        for i,col in enumerate(columns):
            if active&col in [0,active]:continue
            branches+=1
            matching=col if reply>>i&1 else allbits^col
            reject(fresh&matching,(spent&matching)|(fresh&~matching),t-1)
    reject(allbits,0,int(d)-1)
    assert cursor==len(proof)
    tree.update(lowerStates=cursor//4,lowerBranches=branches,lowerDigest=sha256(bytes.fromhex(proof)).hexdigest())
    save('plan.json',tree)
    (out/'lower.hex').write_text(proof+'\n')
    return root,tree

def replay(root,truth,wrong=-1):
    node=root
    transcript=[]
    while type(node) is list:
        question=node[0]
        bit=(truth>>question&1)^int(len(transcript)==wrong)
        transcript.append(2*question+bit)
        node=node[bit+1]
    assert node==truth
    return transcript

def groups(vocabulary,seed):
    def shuffle(items):
        return sorted(items,key=lambda s:sha256((seed+'|'+s).encode()).digest())
    v=shuffle(s for s,y in vocabulary.items() if y<4)
    links=shuffle(s for s,y in vocabulary.items() if y>=4)
    assert len(v)==2*len(links)
    return [(v[2*i],v[2*i+1],s) for i,s in enumerate(links)]

def learn(check):
    root,tree=plan()
    assert tree['depth']==13
    train=source()[0]
    ids={s:i for i,(s,_) in enumerate(inputs('train'))}
    proof='import Concepts\nopen Concepts\nset_option maxRecDepth 12000\nset_option maxHeartbeats 4000000\n'
    records=[]
    for n,ss in enumerate(groups(train,'train58')):
        y=tuple(train[s] for s in ss)
        truth=code(*y)
        first=replay(root,truth)
        bad=(7*n+3)%len(first)
        steps=replay(root,truth,bad)
        th=f'group58_{n}'
        proof+=f'theorem {th} : checked {steps} {truth} := by decide\n#print axioms {th}\n'
        records.append(dict(words=ss,steps=steps,truth=truth,wrong=bad))
    # Bind all admissions to reproducible Lean checks before training.
    p=out/'Recovery.lean'
    p.write_text(proof)
    audit=check(p,'Recovery58')
    assert audit['declarations']==64
    save('Recovery.lean',p.read_bytes())
    logs=[]
    for t in records:
        steps=t['steps']
        logs.append(struct.pack('<17i',*[ids[s] for s in t['words']],len(steps),*(steps+[-1]*(13-len(steps)))))
    save('trace.json',dict(records=records,audit=audit))
    return b''.join(logs)

if __name__=='__main__':print(plan()[1])
