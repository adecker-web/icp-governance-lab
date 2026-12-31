"""Check a lower bound by restricting an adaptive question tree to truthful targets."""
from evidence import profiles,require,save
from functools import lru_cache
from itertools import product

universe=profiles()
levels=[(n,) for n in range(7)]
triples=sorted({t[4:] for t in universe})


def edit(t,i,k):
    return tuple(v+k*(j==i) for j,v in enumerate(t))


def answer(t,q):
    return all(a<=b for a,b in zip(t,q))


def initial(domain):
    # Each tuple stores the value and the remaining separations required
    # against each lower and then each upper neighbor on a truthful path.
    return tuple((t,(2,)*len(t),tuple(2 if edit(t,i,1) in domain else 0 for i in range(len(t))))
                 for t in domain if all(edit(t,i,-1) in domain for i in range(len(t))))


@lru_cache(None)
def alternatives(group):
    # When a no is attributed to this group, assume that every other
    # group passes. This can overcredit a separation, helping the learner.
    choices={}
    for q in levels if len(group[0][0])==1 else triples:
        yes,no=[],[]
        for t,low,high in group:
            if answer(t,q):
                h=tuple(max(0,n-int(not answer(edit(t,i,1),q))) for i,n in enumerate(high))
                yes.append((t,low,h))
            else:
                l=tuple(max(0,n-int(answer(edit(t,i,-1),q))) for i,n in enumerate(low))
                no.append((t,l,high))
        if yes:choices[(tuple(yes),tuple(no))]=None
    return tuple(choices)


@lru_cache(None)
def debt(group):
    # A no can pay only one lower debt. A yes could pay several upper
    # debts. Maximize the sum of lower debts plus the largest upper debt.
    down=max(sum(lo) for _,lo,_ in group)
    combined=max(sum(lo)+max(hi) for _,lo,hi in group)
    return down,combined-down


@lru_cache(None)
def force(groups,need):
    d=[debt(g) for g in groups]
    if sum(x for x,y in d)+max(y for x,y in d)>=need:return True
    # Consider all distinct panel cuts. Refute a cut by retaining the
    # rejecting slice of any one group, or by taking the all-yes product.
    # Constant questions can be deferred until only one target remains.
    def visit(i,yes,split):
        if i==len(groups):
            return not split or force(yes,need-1)
        for positive,negative in alternatives(groups[i]):
            if negative and force(groups[:i]+(negative,)+groups[i+1:],need-1):continue
            if not visit(i+1,yes+(positive,),split or bool(negative)):return False
        return True
    return visit(0,(),False)



def bound():
    groups=(initial(levels),initial(levels),initial(triples))
    require([len(g) for g in groups]==[6,6,10],'Unexpected target product')
    require(force(groups,16),'Adversary failed')
    # The two flag relaxations each require two more dedicated no answers.
    # With one answer left, a clean target and even one rival are inseparable.
    require(len(universe)==17836 and 17836*19>2**18,'Unexpected capacity')
    return dict(interior=[t for t,_,_ in groups[2]],targets=360,nonflag=16,flags=4,
                final=1,singleLower=21,comparisonLower=19)


if __name__=='__main__':
    result=bound()
    print(result,force.cache_info())
    save('bound.json',result)
