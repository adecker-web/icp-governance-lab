"""Synthesize and execute finite, deterministic membership-query plans. No policy labels are stored."""
from functools import lru_cache
from common import start, profiles, full, require, measures, materialize

space = profiles()
triples = sorted({p[4:] for p in space})
require(len(space)==17836 and len(triples)==91,'Unexpected domain')
parts = [(0,1),(0,1),tuple(range(7)),tuple(range(7)),tuple(triples)]


def accepts(rule,x):
    return all(a<=b for a,b in zip(rule,x,strict=True))


def boundary(rule):
    return [rule]+[tuple(v-(i==j) for j,v in enumerate(rule)) for i in range(7)]


probes = boundary(start)
require(all(x in space for x in probes),'Invalid probe')


def embed(j,v):
    if j==4:
        return (*full[:4],*v)
    return (*full[:j],v,*full[j+1:])


def build(domain,limit):
    """Search for a shallow decision tree. Every internal query must be realizable."""
    def permits(r,x):
        return accepts(r,x) if isinstance(r,tuple) else r<=x
    masks = [sum(1<<i for i,r in enumerate(domain) if permits(r,q)) for q in domain]

    @lru_cache(None)
    def visit(mask,depth):
        n = mask.bit_count()
        if n==1:
            return [mask.bit_length()-1]
        if n>1<<depth:
            return None
        options = sorted((abs(2*(mask&m).bit_count()-n),i,m&mask) for i,m in enumerate(masks))
        done = set()
        for _,i,pos in options:
            neg = pos^mask
            if not pos or not neg or pos in done or max(pos.bit_count(),neg.bit_count())>1<<(depth-1):
                continue
            done.update((pos,neg))
            yes = visit(pos,depth-1)
            if yes is None:
                continue
            no = visit(neg,depth-1)
            if no is not None:
                return [i,yes,no]
        return None
    result = visit((1<<len(domain))-1,limit)
    require(result is not None,'No plan at requested depth')
    return result


plans = [build(domain,depth) for domain,depth in zip(parts,[1,1,3,3,7])]


def recover(answer):
    """The unknown rule is accessible solely via answer(probe) -> bool."""
    result = []
    for j,node in enumerate(plans):
        while len(node)>1:
            value = answer(embed(j,parts[j][node[0]]))
            require(type(value) is bool,'Expected one binary decision')
            node = node[1 if value else 2]
        result.append(parts[j][node[0]])
    return (*result[:4],*result[4])


def example(wide):
    """Same vote pattern, same marginal counts. Only the owners behind yes votes change."""
    owners = [0,0,1,2,3,1,4] if wide else [0,0,1,1,2,3,4]
    providers = [0,1,2,3,4,5,0]
    families = [0,1,2,0,1,3,3]
    p = dict(evidence=1,checks=1,seats=[[providers[i],owners[i],families[i],int(i<5)] for i in range(7)])
    require(measures(p)==start,'Example changed')
    return p


def repeated(x):
    return example(True) if x==start else materialize(x,['drift',x])


def expanded_rule(p):
    yes_owners = {owner for _,owner,_,vote in p['seats'] if vote}
    return accepts(start,measures(p)) and len(yes_owners)>=4


def assess(candidate,observations,*,reference,authorized,version,current=46):
    """A simulator may recommend a verified rule. Never modify a production rule."""
    if reference is None or authorized is not True:
        return 'missing authority'
    if type(version) is not int or version<=current:
        return 'stale version'
    if any(type(y) is not bool or accepts(candidate,x)!=y for x,y in observations):
        return 'contradiction'
    if (not isinstance(reference,(tuple,list)) or any(type(v) is not int for v in reference) or
        tuple(reference)!=candidate or candidate not in space):
        return 'specification mismatch'
    if not accepts(start,candidate):
        return 'weaker safeguard'
    return 'verified for simulation'


def investigate(oracle,reference,authorized,version):
    """Check the boundary AND a same-count witness. Continue only under a matching specification."""
    answers = {}
    def ask(q):
        if q not in answers:
            answers[q] = oracle(repeated(q))
        return answers[q]
    for q in probes:
        ask(q)
    control = oracle(example(False))
    if any(type(x) is not bool for x in [*answers.values(),control]):
        return 'missing answer',None
    if control!=answers[start]:
        return 'contradiction',None
    if all(accepts(start,q)==answers[q] for q in probes):
        candidate = start
    else:
        try:
            candidate = recover(ask)
        except ValueError:
            return 'missing answer',None
    status = assess(candidate,list(answers.items()),reference=reference,authorized=authorized,version=version)
    return status,candidate if status=='verified for simulation' else None
