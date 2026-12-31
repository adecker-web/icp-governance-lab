"""Independent exhaustive traversal of a synthesized binary strategy."""
import sys
from pathlib import Path
from collections import Counter
from struct import iter_unpack

sys.path.insert(0,'adapt47')
from common import require, encode, sha, measures, materialize, profiles
from search import Space

src = Path('robust48')
out = Path('build/48')
out.mkdir(parents=True,exist_ok=True)


def save(name,obj):
    data = obj if isinstance(obj,bytes) else encode(obj)
    if (src/name).exists():
        require((src/name).read_bytes()==data, 'Mismatch with '+name)
    (out/name).write_bytes(data)
    return sha(data)


def histogram(counter):
    return sorted([k,v] for k,v in counter.items())


def check(space,data,limit,compare):
    """Negative words end a path. Nonnegative words specify one panel or an exclusive OR."""
    stream = (n for n, in iter_unpack('<i',data))
    d = len(space.rules)
    clean = [0]*d
    flips = [0]*d
    uses = set()
    costs,answers,lie = Counter(),Counter(),Counter()
    pairs = nodes = 0
    trail = []
    largest = [0,0,0]

    def visit(a,b,depth,work):
        nonlocal pairs,nodes
        require(a&b==0 and (a|b)>0, 'Empty or ambiguous branch')
        word = next(stream)
        if word<0:
            target = -1-word
            require(0<=target<d and (a|b)==1<<target,'Leaf is not the unique target')
            # Re-evaluate the actual transcript at the claimed rule.
            diff = [i+1 for i,(yes,y) in enumerate(trail) if (yes>>target)&1!=y]
            require(len(diff)==int(bool(b)),'Wrong discrepancy count')
            pos = diff[0] if diff else 0
            if pos:
                flag = 1<<(pos-1)
                require(not flips[target]&flag,'Duplicate flip')
                flips[target] |= flag
            else:
                require(not clean[target],'Duplicate clean path')
                clean[target] = depth
            lie[pos] += 1
            answers[depth] += 1
            costs[work] += 1
            if work>largest[0]:
                largest[:]=[work,target+1,pos]
            return
        require(depth<limit,'Question limit exceeded')
        nodes += 1
        k,q = divmod(word,d)
        k -= 1
        require(-1<=k<d and k!=q and (compare or k==-1),'Invalid panel index or type')
        mask = space.accept[q]
        uses.add(q)
        if k>=0:
            pairs += 1
            mask ^= space.accept[k]
            uses.add(k)
        for y,m in enumerate((~mask,mask)):
            trail.append((mask,y))
            visit(a&m,(b&m)|(a&~m),depth+1,work+1+(k>=0))
            trail.pop()

    visit(space.start,0,0,0)
    require(next(stream,None) is None,'Trailing instructions')
    require(all(k and f==(1<<k)-1 for k,f in zip(clean,flips)),'Incomplete fault injection')
    require(nodes+1==sum(clean)+d==sum(lie.values()),'Path count')
    for j in sorted(uses):
        x = space.rules[j]
        require(measures(materialize(x,['fault',x]))==x,'Invalid panel')
    return dict(targets=d,clean=lie[0],flipped=sum(clean),paths=sum(lie.values()),nodes=nodes,
                pairs=pairs,profiles=len(uses),depth=histogram(answers),cost=histogram(costs),
                position=histogram(lie),largest=largest,cleanDepth=histogram(Counter(clean)),
                digest=sha(data))


if __name__=='__main__':
    import json
    domain = Space()
    for name,depth in [('compare',19),('single',23)]:
        record = check(domain,(out/(name+'.bin')).read_bytes(),depth,name=='compare')
        print(name,json.dumps(record),flush=True)
        save(name+'.json',record)
