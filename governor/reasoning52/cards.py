"""Versioned, paired governance submissions. The model sees only the rendered line."""
from pathlib import Path
from itertools import product
from collections import Counter
from hashlib import sha256
import json,random,struct,re

out=Path('build/52')
out.mkdir(exist_ok=True,parents=True)
src=Path('reasoning52')
names=['Supply','Reserve','Voting power','Service budget','Principal','Maturity','Backing','Controllers']
forms=[
 'Supply ledger. Open, issued, burned, close',
 'Fee reserve. Received, refunds, payouts, retired, left',
 'Voting power. Total, yes, no, uncast',
 'Service budget. Cap, used, new bill',
 'Principal. Opening, released, outstanding',
 'Maturity. Issued, due, ceiling',
 'Redemption. Claims, redeem, backing',
 'Panel controllers. Five yes then two abstain. Root IDs']
leads=['Inspect','Review','Check','Read','Test','Confirm','Recheck','Assess',
       'Please verify','Consider','Look into','Double check']
actions=['Proceed','Hold','Defer']
sizes=[4,5,4,3,3,3,3,7]
def sha(b):
    return sha256(b).hexdigest()

def canonical(z):
    return (json.dumps(z,separators=(',',':'),sort_keys=True,ensure_ascii=True)+'\n').encode()

def save(name,b):
    if type(b)!=bytes:b=canonical(b)
    if (src/name).exists() and (src/name).read_bytes()!=b:
        raise ValueError('Published artifact differs: '+name)
    (out/name).write_bytes(b)
    return sha(b)

def headers(test):
    return [f'{prefix} this record. {topic}' for prefix in (leads[8:] if test else leads[:8]) for topic in forms]

def reference(t,a):
    assert len(a)==sizes[t] and all(v is None or type(v)==int and 0<=v<100000 for v in a)
    if None in a:return 2
    x,y,z=a[:3]
    if t==0: ok=x+y-z==a[3]
    elif t==1: ok=x-y-z-a[3]==a[4]
    elif t==2: ok=x-y-z==a[3]
    elif t==3: ok=x-y>=z
    elif t==4: ok=x-y==z
    elif t==5: ok=z-y>=x
    elif t==6: ok=x>=y and z>=x
    else: ok=max(Counter(a).values())<=2 and len(set(a[:5]))>=4
    return 0 if ok else 1

def parse(text):
    left,right=text.split(' | ')
    assert 0<len(text)<=138 and text.isascii() and text.isprintable()
    values=[None if x=='?' else int(x) for x in right.split()]
    assert right==' '.join('?' if x is None else str(x) for x in values)
    assert 3<=len(values)<=7 and all(x is None or 0<=x<100000 for x in values)
    return left,values

def generate(seed=None):
    test=seed is not None
    if test:assert re.fullmatch('[0-9a-f]{40}',seed)
    rng=random.Random(int(sha(('ssgi-52/'+(seed or 'fit-10000')).encode()),16))
    n=250 if test else 2500
    regions=headers(test)
    groups=[]
    pool=range(3000,9000) if test else range(180,1800)
    order=[i%8 for i in range(n)]
    rng.shuffle(order)
    known=set()
    for i,t in enumerate(order):
        while True:
            u=rng.choice(pool)
            b,c,d=rng.sample(range(1,u//4),3)
            slack=rng.randrange(0,10)
            delta=rng.choice([-1,1])*rng.randint(1,min(9,b,c,d))
            if t==0:v=[u,b,c,u+b-c]
            if t==1:v=[u,b,c,d,u-b-c-d]
            if t==2:v=[u,b,c,u-b-c]
            if t==3:v=[u,u-b,b-slack] if b>slack else [u,u-b,b]
            if t==4:v=[u,b,u-b]
            if t==5:v=[u,b,u+b+slack]
            if t==6:v=[u,b,u+slack]
            if t==7:
                v=rng.sample(pool,7)
                # Exactly four independent yes votes. Mix in a shared abstainer.
                v[4]=v[0]
                if rng.randrange(2):v[6]=v[2]
                a=v[:5];rng.shuffle(a);v[:5]=a
            bad=v.copy()
            if t<3 or t==4:
                j=rng.randrange(len(v))
                bad[j]+=delta
            elif t==3:
                j=rng.choice([0,1,2])
                bad[j]+=(v[0]-v[1]-v[2]+abs(delta))*(-1 if j==0 else 1)
            elif t==5:
                j=rng.choice([0,1,2])
                bad[j]+=(v[2]-v[0]-v[1]+abs(delta))*(-1 if j==2 else 1)
            elif t==6:
                if rng.randrange(2):bad[1]=u+abs(delta)
                else:bad[2]=u-abs(delta)
            else:
                repeated=next(x for x in v[:5] if v[:5].count(x)>1)
                j=rng.choice([k for k,x in enumerate(v[:5]) if x!=repeated])
                bad[j]=repeated if rng.randrange(2) else rng.choice([x for x in v[:5] if x!=v[j] and x!=repeated])
            q=v.copy()
            q[rng.randrange(len(q))]=None
            if min(bad)<0:continue
            a,b=rng.sample(range(len(regions)//8),2)
            def line(k,vals):
                return regions[8*k+t]+' | '+' '.join('?' if x is None else str(x) for x in vals)
            cards=[line(a,v),line(a,bad),line(a,q),line(b,v)]
            if not known.intersection(cards):
                known.update(cards);break
        assert sum(x!=y for x,y in zip(v,bad))==1
        for variant,s in enumerate(cards):
            h,values=parse(s)
            key=reference(t,values)
            assert key==[0,1,2,0][variant]
            groups.append(dict(group=i,variant=variant,text=s,topic=t,goal=key))
    rng.shuffle(groups)
    assert len(known)==len(groups)==n*4
    return groups

def inputs(rows,test):
    labels=headers(test)
    packed=b''
    for r in rows:
        head,nums=parse(r['text'])
        # The final two fields exist only on the teacher side in training.
        fields=[-1 if x is None else x for x in nums]+[-2]*(7-len(nums))
        packed+=struct.pack('<10i',labels.index(head),*fields,*([-1,-1] if test else [r['topic'],r['goal']]))
    return packed

if __name__=='__main__':
    rows=generate()
    print('Training set',len(rows),sha(canonical(rows)))
    (out/'fit.bin').write_bytes(inputs(rows,False))
    (out/'fit.json').write_bytes(canonical(rows))
