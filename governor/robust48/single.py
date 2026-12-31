"""Construct a 23-answer strategy using one concrete panel per question."""
from functools import lru_cache
from struct import pack
from evidence import out, profiles, require

rules = profiles()
prefixes = sorted({t[:4] for t in rules})
triples = sorted({t[4:] for t in rules})
D,F = len(triples),len(prefixes)
require([p+t for p in prefixes for t in triples]==rules,'Product order')


def bits(mask):
    while mask:
        low = mask & -mask
        yield low.bit_length()-1
        mask -= low


def tests(domain):
    return [sum(1<<i for i,t in enumerate(domain) if all(a<=b for a,b in zip(t,q)))
            for q in domain]


whole = (1<<D)-1
prefix_tests, triple_tests = tests(prefixes), tests(triples)


def neighbors(t,delta):
    near = {tuple(v+delta*(i==j) for i,v in enumerate(t)) for j in range(3)}
    return sum(1<<i for i,x in enumerate(triples) if x in near)


low,high = [[neighbors(t,d) for t in triples] for d in (-1,1)]


def fits(x,y,r):
    return x*(r+1)+y+(x%2)*max(0,r-1-y)<=1<<r


@lru_cache(None)
def tail(k,a,b,c,r):
    """a,b are triples with zero/one discrepancies under the leading prefix.
    c contains the triples possible under each of k larger one-discrepancy prefixes.
    A query can test just the triple, or impose the leading prefix as well.
    """
    x,y,z = a.bit_count(),b.bit_count(),c.bit_count()
    if x+y+z==1 and (not c or r>=(k-1).bit_length()):
        return -1
    if not (x+y+z) or not fits(x,y+k*z,r):
        return None
    for i in bits(a):
        down,up = low[i],high[i]
        need = 2*(a&down).bit_count()+(b&down).bit_count()+(2 if a&up else 1 if b&up or c else 0)
        if need>=r:
            return None
    options = {}
    for j,m in enumerate(triple_tests):
        p,q = a&m,b&m
        u,v = p.bit_count(),q.bit_count()
        for w in (c&m,0) if c else (0,):
            s = w.bit_count()
            if not u+v+s or u+v+s==x+y+z or (a^p,b^q,c^w) in options or (p,q,w) in options:
                continue
            if not (fits(u,x-u+v+k*s,r-1) and fits(x-u,u+y-v+k*(z-s),r-1)):
                continue
            options[(p,q,w)] = (abs((2*u-x)*(r-1)+2*v-y+k*(2*s-z)),j,p,q,w)
    for _,j,p,q,w in sorted(options.values()):
        if (tail(k,a^p,(b^q)|p,c^w,r-1) is not None and
                tail(k,p,q|(a^p),w,r-1) is not None):
            return j,bool(w)
    return None


def emit(n):
    return pack('<i',n)


@lru_cache(None)
def honest_split(mask,first):
    choices = prefix_tests if first else triple_tests
    _,j,p = min((abs(2*v.bit_count()-mask.bit_count()),j,v)
                for j,m in enumerate(choices) if (v:=m&mask) and v!=mask)
    return j,p


@lru_cache(None)
def honest(p,t):
    """All remaining candidates have used their one discrepancy."""
    if p.bit_count()>1:
        j,v = honest_split(p,True)
        return emit(D*j+D-1)+honest(p^v,t)+honest(v,t)
    if t.bit_count()>1:
        j,v = honest_split(t,False)
        return emit(D*(F-1)+j)+honest(p,t^v)+honest(p,v)
    return emit(-1-((p.bit_length()-1)*D+t.bit_length()-1))


def finish(primary,others,a,b,c,r):
    k = others.bit_count()
    answer = tail(k,a,b,c,r)
    require(answer is not None,'Unsolved suffix')
    if answer==-1:
        return honest(others,c) if c else honest(1<<primary,a|b)
    j,free = answer
    m = triple_tests[j]
    w = c&m if free else 0
    return (emit(D*(F-1 if free else primary)+j)
            +finish(primary,others,a&~m,(b&~m)|(a&m),c^w,r-1)
            +finish(primary,others,a&m,(b&m)|(a&~m),w,r-1))


def begin(a,b,j=0,lo=0,hi=6,verify=False,cap=6):
    if not a:
        return honest(b,whole)
    if j==4:
        require(a.bit_count()==1 and b.bit_count()<=3,'Unexpected prefix ambiguity')
        primary = a.bit_length()-1
        require(not (prefix_tests[primary]&b),'Expected only larger rivals')
        return finish(primary,b,whole,0,whole if b else 0,11)
    # Ask each flag twice. For the two concentration limits, use binary search plus
    # a lower-neighbor check. Carry the provider estimate into the owner queries.
    if j<2:
        q = (0,1,6,6) if j==0 else (1,0,6,6)
    else:
        cut = lo-1 if verify else (lo+hi)//2
        q = (1,1,cut,6) if j==2 else (1,1,cap,cut)
    idx = prefixes.index(q)
    res = emit(idx*D+D-1)
    for yes in (False,True):
        m = prefix_tests[idx] if yes else ~prefix_tests[idx]
        p,t = a&m,(b&m)|(a&~m)
        if not p:
            res += honest(t,whole)
        elif j<2:
            res += begin(p,t,j+int(verify),verify=not verify)
        elif verify or lo==hi:
            if not verify and lo>0:
                res += begin(p,t,j,lo,hi,True,cap)
            else:
                res += begin(p,t,j+1,cap=lo)
        else:
            left,right = (lo,cut) if yes else (cut+1,hi)
            if left==right and left!=6:
                res += begin(p,t,j,left,right,True,cap) if left else begin(p,t,j+1,cap=left)
            else:
                res += begin(p,t,j,left,right,False,cap)
    return res


if __name__=='__main__':
    data = begin((1<<F)-1,0)
    (out/'single.bin').write_bytes(data)
    print('Single-panel tree',len(data)//4,'nodes')
