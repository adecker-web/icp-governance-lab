"""Independent reproduction of the certificate search, using integer inequalities."""
from cards import *
from functools import lru_cache
import sys,subprocess as sp
sys.path.insert(0,'learn45')
from verify import check_file

@lru_cache(None)
def minimum(n,edges):
    # No optimum needs four copies. Cutting a larger count to three still
    # separates every opposing outcome that differs on this coordinate.
    best=3*n
    positions=[[i for i in range(n) if m>>i&1] for m in edges]
    for p in product(range(4), repeat=n):
        if sum(p)<best and all(sum(p[j] for j in edge)>=3 for edge in positions):
            best=sum(p)
    return best

def audit():
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    checked=check_file(src/'Reports52.lean','Reports52')
    assert checked['declarations']==7
    print('Lean adversarial report guarantees',checked)
    records=generate((src/'SEED').read_text().strip())
    assert (src/'cards.json').read_bytes()==canonical(records)
    study=json.loads((src/'challenge.json').read_bytes())
    groups=sorted(records,key=lambda r:(r['group'],r['variant']))
    stats=Counter()
    hist=[0]*22
    for i,(r,p) in enumerate(zip(groups,study['plans'],strict=True)):
        _,x=parse(r['text'])
        t=r['topic']
        assert len(p)==len(x) and all(type(k)==int and 0<=k<=3 for k in p)
        v=parse(groups[i//4*4]['text'])[1]
        w=parse(groups[i//4*4+1]['text'])[1]
        j,=[a for a in range(len(x)) if v[a]!=w[a]]
        alt=[v[k] if z is None else z+1+(k%3) for k,z in enumerate(x)]
        if r['variant']!=2:
            alt[j]=v[j] if x[j]==w[j] else w[j]
            alt[(j+1)%len(x)]=None
        rivals=[]
        n=sum(p)
        hist[n]+=1
        stats['total']+=n
        stats['triples']+=3*len(x)
        stats['readAll']+=2*len(x)+1
        stats['shorter']+=n<3*len(x)
        for bits in product(range(2),repeat=len(x)):
            actual=[a if flag else z for flag,z,a in zip(bits,x,alt)]
            outcome=reference(t,actual)
            errors=sum(k*f for k,f in zip(p,bits))
            stats['worlds']+=1
            stats['transcripts']+=n+1
            if outcome!=r['goal']:
                assert errors>=3
                rivals.append(sum(f<<i for i,f in enumerate(bits)))
                stats['rivalTranscripts']+=n+1
            elif not any(bits):
                assert errors==0
                stats['exactTranscripts']+=n+1
            else:
                stats['sameVerdictAbstentions']+=(errors>1)+errors*(errors>2)+(n-errors)*(errors>=1)
        assert n==minimum(len(x),tuple(rivals))
        # A shortest protocol always loses its guarantee on dropping any one report.
        for k,votes in enumerate(p):
            if votes:
                assert any((m>>k&1) and sum(p[h] for h in range(len(p)) if m>>h&1)==3 for m in rivals)
    assert len(groups)==1000 and hist==study['histogram']
    assert all(stats[k]==v for k,v in study['summary'].items())
    assert study['maximum']==max(i for i,c in enumerate(hist) if c)
    print('All fixed schedules minimal over declared alternatives',dict(stats))

if __name__=='__main__':
    audit()
