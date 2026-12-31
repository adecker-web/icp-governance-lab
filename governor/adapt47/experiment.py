"""Exhaustive change study. Orders and fingerprints are deterministic."""
import random
from collections import Counter
from common import save, sha, encode, require, measures, start
from strategy import (space, triples, parts, plans, probes, accepts, recover, embed, repeated,
                      example, expanded_rule, investigate)


def walk(node,j):
    if len(node)>1:
        yield embed(j,parts[j][node[0]])
        yield from walk(node[1],j)
        yield from walk(node[2],j)


def simulate(hidden):
    calls = []
    def binary(x):
        y = accepts(hidden,x)
        calls.append((x,y))
        return y
    target = recover(binary)
    require(target==hidden and len(calls)<=15,'Recovery error')
    alarms = [x for x in probes if accepts(start,x)!=accepts(hidden,x)]
    require(bool(alarms)==(hidden!=start),'Detection error')
    first = probes.index(alarms[0])+1 if alarms else 0
    watched = set(probes[:first] if first else probes)
    # Reuse answers only within one stationary snapshot. No recovery is needed when unchanged.
    total = len(watched|{x for x,_ in calls}) if alarms else len(watched)
    return first,len(calls),total


def histogram(seq):
    return sorted([k,v] for k,v in Counter(seq).items())


def main():
    available = sorted(set(probes).union(*(walk(p,j) for j,p in enumerate(plans))))
    rosters = [dict(x=x,panel=repeated(x)) for x in available]
    require(all(measures(p['panel'])==p['x'] and p['x'] in space for p in rosters),'Unrealizable probe')
    records = [simulate(t) for t in space]
    first,depth,total = zip(*records)
    # An independent, fixed reference check over the same 17,836 rules, with no answer feedback.
    from search import Space
    domain = Space()
    require(domain.rules==space,'Enumeration mismatch')
    def count(xs):
        retained = domain.start
        for x in xs:
            match = domain.accept[domain.index[x]]
            retained &= match if accepts(start,x) else ~match
        return len(space)-retained.bit_count()
    rng = random.Random(470046)
    random_hits = [count(rng.sample(space,8)) for _ in range(256)]
    require(count(probes)==len(space)-1,'Coverage mismatch')
    omitted = [len(space)-1-count(probes[:i]+probes[i+1:]) for i in range(8)]
    require(min(omitted)>0,'Redundant probe')
    require(all(expanded_rule(repeated(x))==accepts(start,x) for x in probes),'Unexpected detection')
    require(not expanded_rule(example(False)) and expanded_rule(example(True)),'Missing collision')
    strict = (*start[:5],6,3)
    weaker = (*start[:5],4,3)
    def oracle(t):
        return lambda p: accepts(t,measures(p))
    scenarios = []
    for name,fn,ref,authorized,version,expected in [
        ('six approvals',oracle(strict),strict,True,47,'verified for simulation'),
        ('unapproved',oracle(strict),strict,False,47,'missing authority'),
        ('missing spec',oracle(strict),None,True,47,'missing authority'),
        ('old version',oracle(strict),strict,True,46,'stale version'),
        ('conflicting spec',oracle(strict),start,True,47,'specification mismatch'),
        ('four approvals',oracle(weaker),weaker,True,47,'weaker safeguard'),
        ('new owner test',expanded_rule,start,True,47,'contradiction'),
        ('missing decision',lambda p:None,start,True,47,'missing answer')]:
        status,replacement = investigate(fn,ref,authorized,version)
        require(status==expected and (replacement is not None)==(status=='verified for simulation'),'Guard failure')
        scenarios.append([name,status,replacement])
    report = dict(start=start,triples=triples,plans=plans,probes=probes,rosters=rosters,
                  first=histogram(first),depth=histogram(depth),combined=histogram(total),
                  records=sha(encode(records)),omitted=omitted,randomHits=random_hits,
                  collision=[example(False),example(True)],scenarios=scenarios)
    print('Cases',len(space),'Detected',len(space)-first.count(0),'rosters',len(rosters))
    print('Detection',report['first'],'recovery',report['depth'],'total',report['combined'])
    print('Missed if omitted',omitted,'random average',sum(random_hits)/256,'random range',min(random_hits),max(random_hits))
    print('Report digest',save('results.json',report))


if __name__=='__main__':
    main()
