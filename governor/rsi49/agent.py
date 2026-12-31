"""Data-only search programs and a trainable residual on frozen token outputs.

No strings are evaluated. The interpreter can only produce a permutation of
eight fact IDs. Programs have no access to labels, training files or the gate.
"""
import base64
from dataclasses import dataclass
import random
import numpy as np
from world import OUT, TRAIN, check, digest, permutation, raw

RANK, WIDTH, SCALE = 4, 1088, 1024
OPS = ['add','either','both','ifLeft','ifRight']
ATOMS = ['left','right','joint','any','none']
FOCUS = ['miss','rate','novel']
STYLES = ['replay','mistakes','diverse']
STEPS = [1,2,4]
GAINS = [1,2,3,4]
SEED = ['add','left','right',0]


def features(name):
    folder = OUT/name
    v = np.fromfile(folder/'vectors.bin',dtype='<i2').astype('int64').reshape(48,576)
    z = np.fromfile(folder/'logits.bin',dtype='<i4').astype('int64').reshape(48,8)
    packed = (folder/'votes.bin').read_bytes()
    check(packed==(folder/'local.bin').read_bytes(),'Lab mismatch')
    lab = np.unpackbits(np.frombuffer(packed,dtype='u1').reshape(48,64),axis=1,
                        bitorder='little').astype('int64')
    return np.concatenate((v,64*lab),axis=1),z


class Decoder:
    def __init__(self,name):
        train,_ = features('train')
        x,self.base = features(name)
        self.x = x - train[TRAIN].sum(0)//len(TRAIN)
        check(abs(self.x).max() < 65536 and abs(self.base).max()<65536,'Input overflow')
        self.pin = {k:digest((OUT/name/(k+'.bin')).read_bytes()) for k in ['vectors','votes','logits']}

    def tokens(self, weights):
        # Both factors are trained. Observed activations and advisory bits
        # occupy different columns of the same rank-four down projection.
        left,right = weights
        return self.base + (((self.x @ left.T) @ right.T + (1<<22)) >> 23)


def init(seed=49):
    rng = random.Random(seed)
    left = np.zeros((RANK,WIDTH),dtype='int64')
    right = np.array([[rng.choice([-512,512]) for _ in range(RANK)] for _ in range(8)],dtype='int64')
    return left,right


def pack(weights):
    return base64.b64encode(b''.join(w.astype('<i2').tobytes() for w in weights)).decode('ascii')


def unpack(s):
    v = np.frombuffer(base64.b64decode(s,validate=True),dtype='<i2').astype('int64')
    check(len(v)==(WIDTH+8)*RANK and abs(v).max()<=16384,'Bad adapter')
    return v[:RANK*WIDTH].reshape(RANK,WIDTH),v[RANK*WIDTH:].reshape(8,RANK)


def validate(code):
    check(type(code) is dict and set(code)=={'rules','gain','edit'},'Program fields')
    rules = code['rules']
    check(type(rules) is list and len(rules)==8,'One expression per check')
    for row in rules:
        check(type(row) is list and len(row)==4 and row[0] in OPS and row[1] in ATOMS and
              row[2] in ATOMS and type(row[3]) is int and -4<=row[3]<=4,'Bad instruction')
    edit = code['edit']
    check(type(edit) is list and len(edit)==4 and edit[0] in FOCUS and edit[1] in STYLES and
          type(edit[2]) is int and edit[2] in STEPS and edit[3] in ['grow','splice','shift'],
          'Bad edit script')
    check(type(code['gain']) is int and code['gain'] in GAINS,'Unknown temperature')


def execute(code, obs, tokens):
    validate(code)
    z = tokens[obs.phrase]
    # One DSL expression per gate. A and B have no labels or evidence values.
    score = (z - z.sum(axis=1,keepdims=True)//8)*code['gain']//4
    for i,(op,a,b,bias) in enumerate(code['rules']):
        x,y = obs.left[:,i],obs.right[:,i]
        atoms = {'left':x,'right':y,'joint':x*y,'any':x|y,'none':np.zeros_like(x)}
        p,q = atoms[a],atoms[b]
        if op=='add':
            term = p+q
        elif op=='either':
            term = p|q
        elif op=='both':
            term = p&q
        elif op=='ifLeft':
            term = np.where(x,p,q)
        else:
            term = np.where(y,p,q)
        score[:,i] += 256*term + 64*bias
    order = np.argsort(-score,axis=1,kind='stable')
    check(permutation(order,len(z)),'Incomplete proposal')
    return order


@dataclass
class Policy:
    code: dict
    weights: tuple

    def rank(self, decoder, bank):
        return execute(self.code,bank.visible,decoder.tokens(self.weights))

    def export(self):
        return {'code':self.code,'weights':pack(self.weights)}

    def pin(self):
        return digest(raw(self.export()))


def seed():
    return Policy({'rules':[SEED.copy() for _ in range(8)],'gain':2,
                   'edit':['miss','replay',2,'grow']},init())


def softmax(z):
    p = np.exp(z-z.max(axis=1,keepdims=True))
    return p/p.sum(axis=1,keepdims=True)


def multiply(x,y):
    return np.einsum('ij,jk->ik',x,y,optimize=False)


def update(decoder, parent, bank, code, steps=6):
    """Policy-selected self-edits. Recompute the student's order every step.
    Distill its own decoder with privileged information about which probes
    succeeded and which were wasted. No test or validation case is used.
    """
    _,style,rate,_ = code['edit']
    ids = bank.visible.phrase
    check(set(ids).issubset(TRAIN),'Adapter trained outside the learning set')
    x = decoder.x/2048.0
    weights = parent.weights
    history = []
    for _ in range(steps):
        left,right = weights
        logits = decoder.tokens(weights)
        z = logits/256.0
        positions = execute(code,bank.visible,logits).argsort(axis=1)
        gaps = (positions>=2)*bank.bad
        success = ((positions<2)*bank.bad).any(axis=1)
        # Backward targets are alternative witnesses to the same rejected conjunction.
        bonus = 5*bank.bad
        if style=='diverse':
            bonus = bonus + 2*gaps
        if style=='mistakes':
            bonus = bonus + gaps
        teacher = softmax(z[ids]+bonus)
        importance = bank.blocked.astype(float)
        if style=='mistakes':
            importance *= 1+3*(~success)
        if style=='diverse':
            importance *= 1+1.0/np.maximum(bank.bad.sum(axis=1),1)
        # Verified successes retain mass. Missed proofs move the residual.
        delta = (teacher-softmax(z)[ids])*importance[:,None]
        g = np.zeros_like(z)
        np.add.at(g,ids,delta)
        g /= max(1,importance.sum())
        a,b = left/SCALE,right/SCALE
        down = multiply(multiply(g,b).T,x)
        up = multiply(g.T,multiply(x,a.T))
        weights = tuple(np.rint(np.clip(w+rate*dw,-16,16)*SCALE).astype('int64')
                        for w,dw in [(a,down),(b,up)])
        history.append(int(success.sum()))
    return Policy(code,weights),history
