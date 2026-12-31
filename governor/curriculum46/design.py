"""Deterministic unlabelled panel and batch generator. No learner or policy imports."""
import hashlib
import itertools
import json
from pathlib import Path

src = Path('curriculum46')
out = Path('build/46')
out.mkdir(exist_ok=True, parents=True)
arms = ('adaptive', 'split', 'random')
stages = (0, 6, 12, 18, 24)
full = (1, 1, 6, 6, 7, 7, 7)


def require(condition, why):
    if not condition:
        raise ValueError(why)


def encode(x):
    return (json.dumps(x, separators=(',', ':'), ensure_ascii=False)+'\n').encode()


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def save(name, obj):
    raw = obj if isinstance(obj, bytes) else encode(obj)
    if (src/name).exists():
        require(raw == (src/name).read_bytes(), 'Changed public evidence '+name)
    (out/name).write_bytes(raw)
    return sha(raw)


def rank(*keys):
    return int(sha(encode(['SSGI46', *keys]))[:16], 16)


def profiles():
    return [p for p in itertools.product(range(2), range(2), range(7), range(7), range(1,8),
                                        range(8), range(8))
            if p[6] <= min(p[4],p[5]) and p[4]-p[6] <= 7-p[5] and bool(p[6])==bool(p[5])]


def reserve(space):
    """Disjoint challenge strata, sampled before observing labels. No training on their summaries."""
    def tier(p):
        e,c,a,b,_,yes,_ = p
        if e and c and min(a,b)>=5 and yes>=5:
            return 0
        if e and c and min(a,b)>=4 and yes>=4:
            return 1
        if e+c == 1 and min(a,b)>=5 and yes>=5:
            return 2
        return 3
    saved = []
    for k,n in enumerate((64,40,24)):
        group = [p for p in space if tier(p)==k]
        saved.extend(sorted(group,key=lambda p:rank('reserve',p))[:n])
    require(len(set(saved))==128,'Challenge set changed')
    return sorted(saved,key=lambda p:rank('order',p))


def measures(panel):
    """Provider and ownership scores count seats outside the largest cluster."""
    members = panel['seats']
    require(len(members)==7, 'Expected seven seats')
    def outside(j):
        ids = [x[j] for x in members]
        return 7-max(ids.count(x) for x in ids)
    yes = [x for x in members if x[3]]
    return (panel['evidence'], panel['checks'], outside(0), outside(1),
            len({x[2] for x in members}), len(yes), len({x[2] for x in yes}))


def materialize(p, key):
    """Realize a requested disagreement as a concrete roster, without consulting the policy."""
    e,c,a,b,total,votes,groups = p
    pos = 0
    def pick(n):
        nonlocal pos
        pos += 1
        return rank(key,pos)%n
    def shuffle(items):
        items = list(items)
        for i in range(len(items)-1,0,-1):
            j = pick(i+1)
            items[i],items[j] = items[j],items[i]
        return items
    def clusters(spare):
        cap = 7-spare
        ids = [0]*cap
        while len(ids)<7:
            ids += [max(ids)+1]*min(7-len(ids),1+pick(cap))
        return shuffle(ids)
    families = list(range(groups)) + [pick(groups) for _ in range(votes-groups)]
    families += list(range(groups,total))
    families += [pick(total) for _ in range(7-len(families))]
    owners, providers = clusters(b), clusters(a)
    names = shuffle(range(7))
    seats = shuffle([[providers[j], owners[j], names[families[j]], int(j<votes)] for j in range(7)])
    result = dict(evidence=e, checks=c, seats=seats)
    require(measures(result)==p, 'Roster did not realize the requested counts')
    return result


def motion(i):
    """Longer simultaneous claims. Change one late ticket or budget in half the batches."""
    key = 'T%03d'%(i+1)
    n = 9+(i//2)%4
    tickets = []
    totals = [0]*5
    for j in range(n):
        k = rank(key,'kind',j)%5
        x = 2+rank(key,'size',j)%23
        tickets.append([k, j+1, x, 6*k+rank(key,'text',j)%6])
        totals[k] += x
    spent = rank(key,'spent')%17
    room = totals[4] + rank(key,'room')%8
    book = [s+rank(key,'balance',j)%9 for j,s in enumerate(totals)]
    if i%2:
        fault = (i//2)%5
        if fault==0:
            tickets[-1][1] = tickets[0][1]
        elif fault==1:
            k = 5+rank(key,'reserved')%3
            tickets[-1] = [k,n,4,6*k+rank(key,'choice')%6]
        elif fault==2:
            book[4] += room+1
            tickets[-1] = [4,n,room+1,24+rank(key,'bill')%6]
        elif fault==3:
            k = tickets[-1][0]
            book[k] = totals[k]-1
        else:
            k = 2+rank(key,'asset')%2
            tickets[-1] = [k,n,book[k]+1,6*k+rank(key,'redeem')%6]
    return dict(id=key,book=book,spent=spent,limit=spent+room,used=[],tickets=tickets)


def cases():
    return [dict(panel=materialize(p,['test',i]),history=motion(i)) for i,p in enumerate(reserve(profiles()))]


if __name__=='__main__':
    universe = profiles()
    print('Feasible summaries',len(universe),'Test fixtures',sha(encode(cases())))
    for i,p in enumerate(universe):
        materialize(p,['check',i])
    print('Every summary has a concrete roster')
