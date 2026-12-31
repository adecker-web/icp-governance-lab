"""Synthetic dockets, verified labels and a bounded self-play curriculum.

Only two noisy alerts and the decoder features enter the ranking code. The
answer bank is complete so counterfactual replay never fabricates an answer.
"""
from collections import Counter
from dataclasses import dataclass
from hashlib import sha256
import json
import random
from pathlib import Path
import numpy as np

SRC = Path('rsi49')
OUT = Path('build/49')
NAMES = ['Permission','Unused ID','Funds','Spending limit','Evidence','Diversity','Support','Ownership']
TRAIN = [i for i in range(48) if i % 6 < 4]
DEV = [i for i in range(48) if i % 6 >= 4]


def check(ok, why):
    if not ok:
        raise ValueError(why)


def raw(obj):
    return (json.dumps(obj, separators=(',', ':'), sort_keys=True)+'\n').encode()


def digest(b):
    return sha256(b).hexdigest()


def write(name, data):
    if not isinstance(data, bytes):
        data = raw(data)
    if (SRC/name).exists():
        check((SRC/name).read_bytes() == data, 'Reproduction mismatch '+name)
    (OUT/name).write_bytes(data)
    return digest(data)


def peak(ids):
    return max(Counter(ids).values(), default=0)


def facts(d):
    k, amt, already, funds, backing, spent, cap, proof, required, seats, known = d
    yes = [s for s in seats if s[3]]
    return [
        k < 5,
        not already,
        k >= 5 or (amt <= funds and (k not in (2,3) or amt <= backing)),
        k != 4 or spent + amt <= cap,
        len(seats) == 7 and proof and required,
        peak(s[0] for s in seats) <= 2 and len({s[2] for s in seats}) >= 4,
        len(yes) >= 5 and len({s[2] for s in yes}) >= 3,
        known and peak(s[1] for s in seats) <= 2 and len({s[1] for s in yes}) >= 4,
    ]


def witness(d):
    # Second calculation uses the ledger's order and the full panel guard.
    k, amt, already, funds, backing, spent, cap, proof, required, seats, known = d
    if already or k in (5,6,7):
        return False
    if k == 4 and amt > cap-spent:
        return False
    if amt > (min(funds,backing) if k in (2,3) else funds):
        return False
    owners = Counter(x[1] for x in seats)
    providers = Counter(x[0] for x in seats)
    votes = [x for x in seats if x[-1]]
    return (proof and required and known and len(seats) == 7 and
            all(n < 3 for n in list(owners.values())+list(providers.values())) and
            len(Counter(x[2] for x in seats)) >= 4 and len(votes) > 4 and
            len(Counter(x[2] for x in votes)) >= 3 and len(Counter(x[1] for x in votes)) >= 4)


def mask(bits):
    return sum(int(b) << i for i,b in enumerate(bits))


def make(rng, phrase, shift=False, focus=None):
    k = phrase // 6
    # Choose an attempted defect or a clean dossier. Some requests are prohibited by design.
    defect = rng.choice([None,None,None,1,2,4,5,6,7]+([3,3] if k==4 else []))
    if focus is not None:
        defect = focus
    bad = [i == defect or rng.randrange(100) < 3 for i in range(8)]
    amount = rng.randint(1,2000)
    funds = amount + rng.randint(0,200) if not bad[2] else rng.randrange(amount)
    backing = funds + rng.randrange(200)
    spent = rng.randint(0,2000)
    cap = spent + (rng.randrange(amount) if bad[3] else amount + rng.randrange(100))
    proof, required = True, True
    if bad[4]:
        proof, required = rng.choice([(False,True),(True,False)])
    seats = [[j,j,j,j<5] for j in range(7)]
    if bad[5]:
        for j in range(3):
            seats[j][0] = 0
    if bad[6]:
        for j in range(5):
            seats[j][2] = j%2
    known = True
    if bad[7]:
        mode = rng.randrange(3)
        if mode == 0:
            known = False
        elif mode == 1:
            seats[1][1] = seats[2][1] = 0
        else:
            seats[1][1],seats[3][1] = 0,2
    rng.shuffle(seats)
    doc = [k,amount,bad[1],funds,backing,spent,cap,proof,required,seats,known]
    ok = facts(doc)
    check(all(ok) == witness(doc), 'Oracle disagreement')
    fail = [not a for a in ok]
    # Complementary alarm channels with imperfect sensitivity and false alarms.
    flags = []
    for rates in [[47,86,48,82,43,85,42,80],[43,45,87,46,82,41,85,47]]:
        chance = [rates[i] if fail[i] else 20 if rates[i] < 50 else 12 for i in range(8)]
        if shift:
            chance = [(2*p+40)//3 for p in chance]
        flags.append(mask(rng.randrange(100)<p for p in chance))
    return [phrase,*flags,mask(fail),doc]


def balanced(seed, bank, count, shift=False):
    rng = random.Random(seed)
    check(count % len(bank)==0, 'Count')
    return [make(rng,i,shift and j%2==1) for j in range(count//len(bank)) for i in bank]


def challenge(round_id, records, missed, previous, adaptive, values):
    """A proposer chooses failure types with observed errors and learning progress."""
    rng = random.Random(49001+101*round_id)
    counts = [0]*8
    for row in records:
        for i in range(8):
            counts[i] += (row[3]>>i)&1
    rates = [100*x//max(1,n) for x,n in zip(missed,counts)]
    reward = [5 + r + max(0,p-r) + v for r,p,v in zip(rates,previous,values)]
    actions = []
    tasks = []
    proposed = [0]*8
    for j in range(192):
        if not adaptive or j%4==0:
            actions.append(None)
            tasks.append(make(rng,rng.choice(TRAIN)))
            continue
        gate = rng.choices(range(8),weights=reward)[0]
        ops = [i for i in TRAIN if (i//6>=5 if gate==0 else i//6==4 if gate==3 else i//6<5)]
        task = make(rng,rng.choice(ops),focus=gate)
        check(task[3] & (1<<gate),'Unrealizable goal')
        tasks.append(task)
        proposed[gate] += 1
        actions.append(gate)
    return tasks, rates, proposed, actions


def reward_proposer(values, actions, old, new):
    # A two-player curriculum. Reward a solver miss that became a hit.
    # Discount unsolved challenges and penalize losses. No validation labels.
    totals = [[] for _ in values]
    for a,before,after in zip(actions,old,new,strict=True):
        if a is not None:
            totals[a].append(int(a in after[:2])-int(a in before[:2]))
    return [max(0,(v+100*sum(ts)//len(ts))//2) if ts else v for v,ts in zip(values,totals)]


def bits(x):
    return (x[:,None] >> np.arange(8)) & 1


@dataclass(frozen=True)
class Observed:
    phrase: np.ndarray
    left: np.ndarray
    right: np.ndarray


class Bank:
    def __init__(self, records):
        ids,a,b,fail = np.array([r[:4] for r in records],dtype='int64').T
        self.visible = Observed(ids,bits(a),bits(b))
        self.bad = bits(fail)
        self.blocked = self.bad.any(axis=1)

    def score(self, order):
        hit = np.take_along_axis(self.bad,order,axis=1)
        pos = np.where(self.blocked,hit.argmax(axis=1)+1,8)
        return int((pos<=2).sum()), int((2*pos+1).sum())

    def gaps(self, order):
        pos = np.argsort(order,axis=1)
        return (self.bad * (pos>=2)).sum(axis=0).tolist()


def key(score):
    return score[0], -score[1]


def gate(old, trial, mistakes):
    return not mistakes and key(trial)>key(old)


def permutation(order, count):
    return (order.shape==(count,8) and order.dtype.kind in 'iu' and
            np.array_equal(np.sort(order,axis=1),np.broadcast_to(np.arange(8),order.shape)))
