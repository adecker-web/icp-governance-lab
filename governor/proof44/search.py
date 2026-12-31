"""Small witnesses guide candidate elimination. Only Lean can close a goal."""
from domain import product, resources, require, domain

def settle(k, identifier, amount, funds, spent, cap, used):
    if k not in resources or identifier in used or funds[k] < amount or (k=='I' and spent+amount>cap):
        return funds,spent,used
    return {**funds,k:funds[k]-amount},spent+(amount if k=='I' else 0),used|{identifier}

def propose(mask,r):
    return mask & r['met'] == mask

def examples(pair):
    """Probe both equal and different IDs, independently varying money and spending authority."""
    a,d = pair
    axes = [k for k in resources if k in pair]
    opening = dict.fromkeys(resources,4)
    for x,y in product([1,2],repeat=2):
        for amounts in product([4,1,2,3],repeat=len(axes)):
            b = {**opening,**dict(zip(axes,amounts))}
            for margin,spent,j in product([4,1,2,3] if 'I' in pair else [4],[0,1],[1,2]):
                limit = margin+spent
                after,cost,used = settle(a,1,x,b,spent,limit,set())
                if (a in resources and not used) or not settle(d,j,y,b,spent,limit,set())[2]:
                    continue
                final = settle(d,j,y,after,cost,limit,used)
                actual = len(final[2])>len(used)
                flags = int(j!=1)+2*int(b[d]>=x+y)+4*int(margin>=x+y)
                yield dict(book=[*b.values(),spent],limit=limit,j=j,x=x,y=y,met=flags,paid=actual)

def analyze(p):
    tests = list(examples(p))
    failures = {}
    for mask in domain(p):
        bad = [r for r in tests if propose(mask,r)!=r['paid']]
        if bad:
            failures[mask]=dict(example=bad[0],unsafe=sum(not r['paid'] for r in bad),blocked=sum(r['paid'] for r in bad))
    left = set(domain(p))-set(failures)
    # No tie-breaking by guessing. Unresolved or multiple survivors stop this release.
    require(len(left)==1,'Unresolved target '+p)
    return dict(mask=left.pop(),failures=failures,count=len(tests),positive=next(r for r in tests if r['paid']))

def repair(p,task,order):
    queue = list(order)
    trace = []
    require(sorted(queue)==list(domain(p)),'Incomplete proposal ranking')
    while queue:
        k = queue[0]
        trace.append(k)
        if k not in task['failures']:
            require(k==task['mask'],'Unexpected search result')
            return trace
        r = task['failures'][k]['example']
        queue = [h for h in queue if propose(h,r)==r['paid']]
        require(k not in queue,'Unproductive witness')
    raise ValueError('No supported rule')
