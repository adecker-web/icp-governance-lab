"""Independent arithmetic and policy search for the Phase 55 release."""
from pathlib import Path
from functools import cache
from itertools import product
from operator import lt,eq,le,gt,ne,ge
from base64 import b64decode
import json,struct,sys,subprocess as sp
sys.path.insert(0,'learn45')
from verify import check_file

src,out=Path('active55'),Path('build/55')
out.mkdir(parents=True,exist_ok=True)
get=lambda name:json.loads((src/(name+'.json')).read_bytes())
ops=[lt,eq,le,gt,ne,ge]
def bit(m,j):
    return int(ops[m-1](j,1))

def keys(name):
    items=get(name)
    return sorted((s,int(m)) for m,v in items.items() for s in v)

# Recompute expected cost without constructing 42 possible worlds.
# A surviving policy with a contradiction has just one remaining schedule.
# Without one, any unasked position and the clean schedule are still possible.
def optimum(prior):
    @cache
    def solve(state,remaining):
        if len(state)<=1:
            return 0
        if remaining==0:
            return 10**9
        weight=sum(prior[m-1]*(1 if used else remaining+1) for m,used in state)
        return weight+min(sum(solve(tuple((m,used+int(bit(m,j)!=v))
                        for m,used in state if not used or bit(m,j)==v),remaining-1)
                        for v in (0,1)) for j in range(3))
    answer=solve(tuple((m,0) for m in range(1,7)),6)
    solve.cache_clear()
    return answer

def check(records,terms,totals):
    actual=wrong=theory=0
    for r in records:
        m=terms[r['i']][1]
        log=r['log']
        assert 1<=len(log)<=6 and all(0<=j<3 and v in (0,1) for j,v in log)
        assert [i+1 for i,(j,v) in enumerate(log) if bit(m,j)!=v]==(
            [r['slot']] if 0<r['slot']<=len(log) else [])
        possible=lambda h:[a for a in range(1,7) if sum(bit(a,j)!=v for j,v in h)<=1]
        assert possible(log)==[m] and len(possible(log[:-1]))>1 and m==r['result']
        actual+=len(log)
        wrong+=int(0<r['slot']<=len(log))
        assert len(r['prior'])==6 and sum(r['prior'])==14
        theory+=optimum(tuple(r['prior']))
    assert (actual,wrong,theory)==(totals['queries'],totals['actualFlips'],totals['expectedNumerator'])
    return dict(labels=len(records),queries=actual,falseReplies=wrong,weightedCost=theory)

def tset(text):
    s='  '+text+'  '
    return {('char',s[i:i+3]) for i in range(len(s)-2)}|set(product(range(4),text.split()))

def language(split,res):
    # Recompute the test scores directly from the certified signed coefficients.
    coeff=struct.unpack('<504i',b64decode(get('receipt')['checkpoint'],validate=True))
    pool=keys('pool')
    tokens=[tset(s) for s,_ in pool]
    assert list(coeff[432:456])==[r['i'] for r in get('training')['records']]
    assert list(coeff[456:480])==[r['result'] for r in get('training')['records']]
    assert list(coeff[480:])==[len(r['log']) for r in get('training')['records']]
    assert all(sum(coeff[i:i+6])==0 for i in range(0,432,6))
    bank=get('held-votes')['calls']
    acc=unsafe=holds=exact=0
    for (s,y),r in zip(keys(split),res['rows'],strict=True):
        ts=tset(s)
        sim=[4000*len(ts&v)**2//(len(ts)+len(v))**2 for v in tokens]
        votes=bank[s]
        scores=[1000*(votes.count(m)+2*(votes[3]==m))+sum(a*b for a,b in zip(sim,coeff[m-1:432:6],strict=True))
                for m in range(1,7)]
        pred=scores.index(max(scores))+1
        gap=max(scores)-sorted(scores)[-2]
        assert (s,y,pred,gap)==(r['s'],r['y'],r['m'],r['gap'])
        assert r['prior']==[1+votes.count(m)+4*(pred==m) for m in range(1,7)]
        exact+=int(y==pred)
        for j in range(3):
            x,b=bit(pred,j),bit(y,j)
            acc+=int(x==b)
            unsafe+=int(x>b)
            holds+=int(x<b)
    z=res['current']
    assert (exact,acc,unsafe,holds)==tuple(z[k] for k in ['exact','right','unsafe','holds'])
    order=sorted(range(len(res['rows'])),key=lambda i:res['rows'][i]['gap'])
    e=res['evidence']
    assert [r['i'] for r in e['records']]==order[:len(order)//3]
    return check(e['records'],keys(split),e['cost'])

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    assert 'version 4.19.0,' in sp.check_output(['lean','--version'],text=True)
    s=get('summary')
    report={'training':check(get('training')['records'],keys('pool'),s['training']['cost'])}
    for split in ['related','distant']:
        report[split]=language(split,s[split])
    assert optimum((1,)*6)==214
    print('Independent audit',report,flush=True)
    proof=check_file(src/'Evidence55.lean','Evidence55')
    assert proof["declarations"]==15
    print('Lean',proof)
    body=json.dumps(dict(report=report,lean=proof),indent=2)+'\n'
    if (src/'bounds.json').exists():
        assert body==(src/'bounds.json').read_text()
    (out/'bounds.json').write_text(body)
