"""Retention learns from four counterfactual replay choices on training-only probes."""
from copy import deepcopy
from dataclasses import dataclass
from random import Random
from collections import Counter
import base64
import numpy as np
from core50 import Model, metrics, signals, Bank, check
from agent import Policy, update
from evolve import mutate, prioritize, refine, combine

EXPERTS = ['recent','uniform','priority','coverage']


def ids(index):
    value = sum(1<<int(i) for i in index)
    return base64.b64encode(value.to_bytes(192,'little')).decode()


@dataclass
class Item:
    serial: int
    row: list
    was_early: bool = False
    uses: int = 0


def candidates(parent, decoder, rows, seed):
    """All editors see exactly 192 replay examples. No validation labels."""
    bank = Bank(rows)
    root = parent.policy
    rng = Random(seed)
    order = parent.rank(decoder,bank.visible)
    targets = prioritize(root.code,bank,order,[0]*8)
    def train(code,steps):
        return update(decoder,root,bank,code,steps=steps)[0]

    options = []
    def emit(policy,delta,name):
        model = Model(policy,delta)
        options.append((name,model))
    # Short steps preserve an option near the previous program.
    edits = []
    for index in range(8):
        code = deepcopy(root.code)
        if index>=2:
            code = mutate(root,index,rng,targets)
            if index>=4:
                refine(code,bank,targets[index-4])
        if index==1:
            code['edit'][1] = 'replay'
        nxt = train(code,1 if index<2 else 3)
        edits.append(nxt)
        emit(nxt,parent.delta,'edit'+str(index))
    best = max(edits,key=lambda p:bank.score(p.rank(decoder,bank))[0])
    merged,_ = combine(best,edits,bank,decoder)
    emit(train(merged,3),parent.delta,'combine')

    # A smoothed estimate of the predictive value of each warning pair.
    # Normalize within check to leave the operation prior to the decoder.
    states = bank.visible.left+2*bank.visible.right
    table = np.zeros((8,4),dtype='int64')
    for i in range(8):
        fails = int(bank.bad[:,i].sum())
        for s in range(4):
            chosen = states[:,i]==s
            hits = int(bank.bad[chosen,i].sum())
            # Estimate posterior odds relative to before observing the signal.
            pos = (hits+2)*(len(rows)-fails+8)
            neg = (int(chosen.sum())-hits+2)*(fails+8)
            table[i,s] = 300*(pos-neg)//(pos+neg)
    base = signals(root.code)
    current = base+np.array(parent.delta)
    centered = table-table.sum(axis=1,keepdims=True)//4 + current.sum(axis=1,keepdims=True)//4
    for i,divisor in enumerate([8,4,2,1]):
        learned = np.clip(current+(centered-current)//divisor-base,-2048,2048).tolist()
        emit(root,learned,'calibrate'+str(i))
        emit(edits[0],learned,'joint'+str(i))
    # An operation-blind alternative can place less weight on the generic
    # permission alarm, leaving more room for likely resource failures.
    for i in range(3):
        adjusted = np.array(parent.delta,dtype='int64')
        adjusted[0] -= [32,64,128][i]
        emit(root,np.clip(adjusted,-2048,2048).tolist(),'permission'+str(i))
    # A global rewrite may harm an unrelated responsibility. Explore smaller
    # changes, with directions determined by the same replay evidence.
    for step in [2,4,8,16]:
        weights = tuple(a+np.rint((b-a)/step).astype('int64')
                        for a,b in zip(root.weights,edits[0].weights))
        emit(Policy(root.code,weights),parent.delta,'damp'+str(step))
    residual = centered-current
    # Look for individual alarms with many observations and a large residual.
    confidence = np.stack([(states==s).sum(axis=0) for s in range(4)],axis=1)
    ranking = np.argsort(-(abs(residual)*confidence).ravel(),kind='stable')
    for k in ranking[:12]:
        i,j = divmod(int(k),4)
        for step in [8,32]:
            delta = np.array(parent.delta)
            move = int(np.clip(residual[i,j],-step,step))
            delta[i,j] = np.clip(delta[i,j]+move,-2048,2048)
            emit(root,delta.tolist(),'alarm%d.%d.%d'%(i,j,move))
    check(len(options)==48,'Proposal count')
    return options


def remember(items, arriving, probe, model, decoder, credit, seed, arm):
    pool = items+arriving
    check(len(pool)==576 and len(probe)==96,'Bad memory stream')
    bank = Bank([x.row for x in pool])
    order = model.rank(decoder,bank.visible)
    found = np.take_along_axis(bank.bad,order[:,:2],axis=1).any(1)
    for x,hit in zip(pool,found):
        x.was_early |= bool(hit)
    keys = Counter((x.row[0]//6, x.row[3]) for x in pool)
    rng = Random(seed)
    tie = [rng.getrandbits(30) for _ in pool]
    def failure(j):
        x = pool[j]
        return (4*int(x.was_early and not found[j])+2*int(bank.blocked[j] and not found[j])
                +int(x.uses==0))
    def rare(j):
        x = pool[j]
        return (1+int(x.uses==0))*1024//keys[x.row[0]//6,x.row[3]]
    ranks = [sorted(range(len(pool)),key=lambda j:(val(j),tie[j]),reverse=True) for val in [
        lambda j:pool[j].serial, lambda j:tie[j], failure, rare]]
    reward = []
    new_credit = credit[:]
    if arm in ('adaptive','aggregate'):
        evaluation = Bank(probe)
        for ranking in ranks:
            subset = Bank([pool[j].row for j in ranking[:192]])
            trial,_ = update(decoder,model.policy,subset,model.policy.code,steps=2)
            proposal = Model(trial,model.delta)
            plan = proposal.rank(decoder,evaluation.visible)
            early,cost = evaluation.score(plan)
            reward.append(32*early-cost//4)
        # Discounted relative gains train an allocation over all four experts.
        # Limit the largest credit and retain positive exploration mass.
        avg = sum(reward)//4
        new_credit = [min(96,max(-96,(3*v+2*(r-avg))//4)) for v,r in zip(credit,reward)]
        weights = [max(4,32+v) for v in new_credit]
    else:
        weights = [int(arm==e) for e in EXPERTS]
    # Weighted round robin without replacement. Allocate both the active
    # replay set and the reserve so an evicted ID can never be resurrected.
    picks,seen,counts,heads = [],set(),[0]*4,[0]*4
    for k in range(384):
        e = max(range(4),key=lambda i:weights[i]*(k+1)-counts[i]*sum(weights))
        while ranks[e][heads[e]] in seen:
            heads[e] += 1
        j = ranks[e][heads[e]]
        counts[e] += 1
        seen.add(j)
        picks.append(pool[j])
        if k==191:
            replay_counts = counts[:]
    for x in picks[:192]:
        x.uses += 1
    check(len(seen)==384,'Duplicate memory item')
    saved = [x.serial for x in picks]
    old = {x.serial for x in items}
    stats = dict(reward=reward,credit=new_credit,allocation=replay_counts,
                 older=len(old.intersection(saved[:192])),dropped=len(old.difference(saved)),
                 retained=ids(saved),replay=ids(saved[:192]))
    return picks,[x.row for x in picks[:192]],new_credit,stats
