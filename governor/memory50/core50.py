"""Shared arithmetic. Only descriptions and warnings enter the blind policy."""
from pathlib import Path
import sys
import json
import numpy as np
from dataclasses import dataclass

sys.path.insert(0,'rsi49')
from agent import features, Decoder, Policy, validate, pack, unpack
from world import Bank, TRAIN, DEV, balanced, permutation, check, digest, raw

SRC = Path('memory50')
OUT = Path('build/50')
OUT.mkdir(exist_ok=True,parents=True)
ARMS = ('adaptive','recent','uniform','priority','aggregate')
STREAMS = (50100,50200,50300)
KINDS = ['Principal withdrawal','Maturity conversion','nICP redemption','cICP redemption',
         'Service invoice','Voting reward','Higher limit','Read only']
ZERO = [[0]*4 for _ in range(8)]
ROUNDS = 6


def write(name,value):
    data = value if type(value) is bytes else raw(value)
    if (SRC/name).exists():
        check(data==(SRC/name).read_bytes(),'Published evidence changed: '+name)
    (OUT/name).write_bytes(data)
    return digest(data)


def pinned(path,sha):
    b = Path(path).read_bytes()
    check(digest(b)==sha,'Unexpected dependency '+str(path))
    return json.loads(b)


def init():
    a = pinned('rsi49/hybrid.json','aecaf0e1c081f64980487c8507b55ac85e99ce72d6e5f0b5b2bdcc67ac4295d5')[-1]
    return Model.load(dict(**a,delta=ZERO))


def signals(code):
    validate(code)
    result = []
    for op,p,q,bias in code['rules']:
        line = []
        for n in range(4):
            x,y = n%2,n//2
            atoms = dict(left=x,right=y,joint=x*y,any=x|y,none=0)
            a,b = atoms[p],atoms[q]
            term = dict(add=a+b,either=a|b,both=a&b,ifLeft=a if x else b,ifRight=b if y else a)[op]
            line.append(256*term + 64*bias)
        result.append(line)
    return np.array(result,dtype='int64')


@dataclass
class Model:
    policy: Policy
    delta: list

    @classmethod
    def load(cls,state):
        check(set(state)=={'code','weights','delta'},'Unexpected program fields')
        validate(state['code'])
        table = np.array(state['delta'])
        check(table.shape==(8,4) and table.dtype.kind=='i' and abs(table).max()<=2048,
              'Invalid warning correction')
        return cls(Policy(state['code'],unpack(state['weights'])),state['delta'])

    def export(self):
        return dict(**self.policy.export(),delta=self.delta)

    def pin(self):
        return digest(raw(self.export()))

    def components(self,decoder):
        code = self.policy.code
        z = decoder.tokens(self.policy.weights)
        z = (z-z.sum(1,keepdims=True)//8)*code['gain']//4
        return z,signals(code)+self.delta

    def rank(self,decoder,visible):
        z,a = self.components(decoder)
        values = z[visible.phrase]+a[np.arange(8),visible.left+2*visible.right]
        return np.argsort(-values,axis=1,kind='stable')


def metrics(bank,order):
    check(permutation(order,len(bank.bad)),'Incomplete or repeated check')
    results = np.take_along_axis(bank.bad,order,axis=1)
    pos = np.where(bank.blocked,1+results.argmax(axis=1),8)
    kinds = bank.visible.phrase//6
    hits = np.bincount(kinds[pos<=2],minlength=8).tolist()
    return [hits,int((2*pos+1).sum())]


def pair(bankset,model):
    return [metrics(b,model.rank(d,b.visible)) for b,d in bankset]


def key(scores):
    return sum(sum(v) for v,_ in scores), -sum(r for _,r in scores)


def admissible(prior,trial,errors=0,strict=True):
    check(len(prior)==len(trial)==2,'Both suites are required')
    for suite in (prior,trial):
        for hits,cost in suite:
            check(len(hits)==8 and all(type(v) is int and 0<=v<=65536 for v in hits+[cost]),
                  'Malformed scores')
    if errors or key(trial)<=key(prior):
        return False
    if not strict:
        return True
    return all(d<=c and all(x>=y for x,y in zip(new,old,strict=True))
               for (old,c),(new,d) in zip(prior,trial,strict=True))


def validation():
    earlier = pinned('rsi49/study.json','b7cfdda1a7e35bc68b82769014dbdf35a8f76b1f2b9f94f09bd934f14e402660')
    sets = [balanced(50002,DEV,1024),balanced(49003,range(48),1536,True)]
    check([x[:4] for x in sets[1]]==earlier['rows'],'Historical filing mismatch')
    return sets


def lean_digest(rows):
    return digest(raw([r[-1] for r in rows]))


def source():
    names = ['PROTOCOL.md','core50.py','retain.py','run.py','Guard50.lean',
             'audit50.py','protect.py','fresh.py','lab.mjs','score50.py']
    return {p:digest((SRC/p).read_bytes()) for p in names}
