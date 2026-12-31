"""Three modest, separately trained text models. Deterministic, no decoder features."""
from collections import Counter
from math import log,sqrt
import random,re,json
from fit import read,save,P,lessons
def words(t):return re.findall("[a-z0-9]+",t.lower())
def bayes(rows,n):
    counts=[Counter() for i in range(n)]
    for y,t in rows:counts[y].update(words(t))
    lex=set().union(*counts)
    def vote(t):
        a=[w for w in words(t) if w in lex]
        return [sum(log((c[w]+.2)/(sum(c.values())+.2*len(lex))) for w in a) for c in counts]
    return vote
def unit(x):
    m=sqrt(sum(v*v for v in x.values())) or 1
    return {k:v/m for k,v in x.items()}
def dot(x,w):return sum(v*w.get(k,0) for k,v in x.items())
def chars(rows,n):
    def features(t):
        s=' '+' '.join(words(t))+' '
        return unit(Counter(s[i:i+d] for d in (3,4,5) for i in range(len(s)-d+1)))
    means=[Counter() for i in range(n)]
    for y,t in rows:means[y].update(features(t))
    v=list(map(unit,means))
    return lambda t:[dot(features(t),m) for m in v]
def linear(rows,n):
    def features(t):
        a=words(t)
        return unit(Counter(a+['^'+a[0]]*2+[x+' '+y for x,y in zip(a,a[1:])]))
    w=[Counter() for i in range(n)]
    totals=[Counter() for i in range(n)]
    train=[(y,features(t)) for y,t in rows]
    rng=random.Random(4200)
    for _ in range(15):
        rng.shuffle(train)
        for y,x in train:
            s=[dot(x,v) for v in w]
            rival=max((i for i in range(n) if i!=y),key=s.__getitem__)
            if s[rival]+.35>s[y]:
                w[y].update(x);w[rival].subtract(x)
            for a,b in zip(totals,w):a.update(b)
    return lambda t:[dot(features(t),m) for m in totals]
def classify(data,tests,n):
    train=[(y,t) for group in data for y,t in group]
    assert len({t.lower() for _,t in train})==len(train)
    assert not set(t.lower() for _,t in train)&set(t.lower() for t in tests)
    models=[f(group,n) for f,group in zip([bayes,chars,linear],data)]
    def rank(scores):
        a,b=sorted(range(n),key=scores.__getitem__,reverse=True)[:2]
        return a if scores[a]-scores[b]>1e-10 else 255
    return [[rank(f(t)) for f in models] for t in tests]
def previous(name):return json.loads(P('swarm41',name+'.json').read_text())
if __name__=='__main__':
    cases=read('cases')+previous('cases')
    tests=[q['text'] for q in cases]
    train=read('review-training')
    original=''.join(p.read_text().lower() for p in [P('guard39/training.json'),P('swarm40/extra.json'),P('swarm41/lessons.json')])
    assert len(set(t.lower() for t in tests))==96
    assert all(t.lower() not in original for t in tests+[r[2] for r in train])
    reviews=classify([[(y,t) for j,y,t in train if i==j] for i in range(3)],tests,2)
    allrows=lessons()
    assert len(set(t.lower() for a in allrows for _,t in a))==156
    assert not set(t.lower() for a in allrows for _,t in a)&set(q['text'].lower() for q in read('exam'))
    technical=classify(allrows[1:],[q['text'] for q in read('exam')],13)
    save('reviews',reviews)
    save('technical',technical)
