"""Integer replay and prospective commitments. Uses only the standard library."""
from collections import Counter
from functools import lru_cache
from hashlib import sha256
import json

DAY, U = 86400, 10**6
MARKS = (0, 21600, 43200, DAY, 2*DAY, 3*DAY)

def digest(value):
    return sha256(json.dumps(value, separators=(',', ':')).encode()).hexdigest()

def fit(rows):
    return tuple((*path, n) for path, n in Counter(tuple(r[1:]) for r in rows).items())

def knots(d):
    return (0, 21600, 43200, DAY, 129600, 172800, 259200, (21-d)*DAY+25200)

@lru_cache(maxsize=16384)
def score(m, p, c, d, linked, t, seen):
    k = knots(d)
    def through(i, when):
        if i == 7:
            return 0
        return min(U, max(0, (when-k[i])*U//(k[i+1]-k[i])))
    rows = [(a, b if linked else 7, cause if linked else int(a<7), n*(1+(c==code)))
            for code, l, a, b, cause, n in m if l or not linked]
    rows.extend([(6,7,1,1), (7,7,0,1)])
    if linked:
        rows.extend([(6,0,2,1), (7,0,2,1)])
    totals = Counter()
    hist = Counter()
    for a, b, cause, w in rows:
        totals[a<7] += w
        hist[a] += w
    pool = 10000*U*totals[True]*totals[False]
    incidence = [0,0,0]
    still = deploy = tomorrow = 0
    for a, b, cause, w in rows:
        scale = w*(p*totals[False] if a<7 else (10000-p)*totals[True])
        low, high = (0, through(b,t)) if seen else (through(b,t), U)
        start = max(low, through(a,t))
        pending = scale*max(high-start,0)
        still += pending
        if a<7:
            deploy += pending
            tomorrow += scale*max(min(high,through(a,t+DAY))-start,0)
        if cause:
            incidence[cause] += scale*through(a if cause==1 else b,t)
    first, peer = [v*10000//pool for v in incidence[1:]]
    def percentile(tenths):
        goal = tenths*totals[True]
        for i in range(7):
            if goal <= 10*hist[i]:
                return k[i] - (-(k[i+1]-k[i])*goal//(10*hist[i]))
            goal -= 10*hist[i]
        raise ValueError('Missing active paths')
    return [[1, deploy*10000//(still or 1), tomorrow*10000//(still or 1)],
            [first,peer,10000-first-peer], [percentile(q) for q in (1,5,9)]]

def projections(m,x):
    p,c,d,l = x
    base = 10000*sum(n for _,_,a,_,_,n in m if a<7)//sum(r[-1] for r in m)
    result = []
    for t in [0,21600,43200,*range(DAY,(21-d)*DAY,DAY),knots(d)[-1]]:
        paths = [score(m,v,g,d,h,t,0) for v,g,h in [(base,4,0),(p,4,0),(p,c,0),(p,c,l)]]
        result.append([t,paths,score(m,p,c,d,l,t,1) if l and t else None])
    return result

def options(train, phase97, code, d):
    m = fit(train)
    values = sorted({v[0] for row in phase97['options'] for v in row})
    return [[p, *[digest(projections(m,[p,code,d,l])) for l in [0,1]]] for p in values]
