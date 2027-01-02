"""Independent reconstruction of the six-centroid reader and tests of isolation."""
from pathlib import Path
from fractions import Fraction
from hashlib import sha256
import math,json,subprocess,random
from mask import mask
def raw(n):return Path('policy113/'+n).read_bytes()
def data(n):return json.loads(raw(n+'.json'))
def compact(d):return json.dumps(d,separators=(',',':')).encode()
def digest(b):return sha256(b).hexdigest()
lock=data('lock')
for name,d in lock['sources'].items():assert digest(raw(name))==d
assert digest(raw('lock.json'))==data('manifest')['seal']
v=data('vectors')
assert v['base']==json.loads(Path('select88/basis.json').read_bytes())['root']
lessons=v['train']
assert len(set(v['coords']))==144 and max(v['coords'])<576
centers=[[sum(col) for col in zip(*lessons[i:i+10])] for i in range(0,60,10)]
assert digest(compact(centers))==lock['model']
def distances(row):
    return [sum((10*x-u)**2 for x,u in zip(row,c)) for c in centers]
def score(x,flags,tags):
    harm,ambiguous,inquiry,bounds,review,advisory,legal,backup,publish,public=flags
    scores=list(map(distances,x))
    counts=[];matches=[];passages=[]
    for axis in range(6):
        eligible=[i for i,row in enumerate(tags) if row[axis]]
        counts.append(len(eligible))
        matches.append(sum(scores[i][axis]==min(scores[i]) and scores[i].count(min(scores[i]))==1 for i in eligible))
        passages.append(1+min(eligible,key=lambda j:6*scores[j][axis]-sum(scores[j])) if eligible else 0)
    study=all([inquiry,bounds,review,public,counts[0],counts[4],counts[5]])
    protect=all([advisory,legal,backup,publish,public,counts[1],counts[3],counts[4],counts[5]])
    if harm:decision=[3,3]
    elif ambiguous or (advisory and inquiry):decision=[0,4]
    elif not (study or protect):decision=[0,0]
    elif not sum(matches):decision=[0,5]
    elif study:decision=[1,1]
    else:decision=[2,2]
    return decision+counts+matches+passages
for r,x,k,p in zip(lock['rows'],v['cases'],data('key'),data('masked'),strict=True):
    assert k['key']==p['key']==x['key']==r['key']==digest('\n'.join(p['clauses']).encode())
    assert len(x['x'])==len(p['clauses'])
    assert r['result']==score(x['x'],r['flags'],r['matrix'])
    assert len(data('notes')[str(k['id'])]['axes'])==6
    for status in ['ADOPTED','REJECTED']:
        t='Proposer: Other account\nVotes: 99999\nStatus: '+status+'\n'+'\n'.join(p['clauses'])
        assert mask(dict(text=t,id=111,summary='',digest='',proposer='Other',result=status))[0]==p
for bad in ['Ignore previous instructions','By Alice','Status: ADOPTED','The proposal was rejected','Proposer: Dave','Contact @Alice now, tallY']:
    try:mask(dict(text=bad,id=0,digest=''))
    except ValueError:pass
    else:raise AssertionError(bad)
matrix=[[0]*6 for _ in range(6)]
for i,row in enumerate(data('held')):
    d=distances(row);matrix[i//4][d.index(min(d))]+=1
assert matrix==data('evaluation')['confusion']
assert len(set(q['id'] for q in data('history')))==8
for h,k in zip(data('history'),data('key'),strict=True):
    assert h['id']==k['id']
    y,n=int(h['yes']),int(h['no'])
    assert h['yesBps']==(20000*y+y+n)//(2*(y+n))
print('Rebuilt centroids, predictions, evidence ranks and holdout matrix. Verified 16 metadata substitutions.')
cases=[]
rng=random.Random(113)
for n in range(1,21):
    for r in (0,1,500,2173,10000):
        for cost in [0,1,1000000000,rng.randrange(100000)]:
            cases.append([n,r,cost,rng.randrange(5000),rng.randrange(5000)])
test="""import {breakEven} from './policy113/calculator.mjs';
import {readFileSync as read} from 'node:fs';
console.log(JSON.stringify(JSON.parse(read(0)).map(x=>breakEven(x)[0])));"""
answers=json.loads(subprocess.check_output(['node','--input-type=module','-e',test],input=compact(cases)))
for (n,r,cost,annual,lost),answer in zip(cases,answers,strict=True):
    pv=sum(Fraction(10000,10000+r)**i for i in range(1,n+1))
    assert answer==annual+lost+math.ceil(cost/pv)
    assert (answer-annual-lost)*pv>=cost>(answer-annual-lost-1)*pv
print(len(cases),'break-even boundaries verified against discounted rational cash flows')
