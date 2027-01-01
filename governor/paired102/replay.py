"""Independent integer replay. Read the prior forecasts, archived documents and first transitions."""
from hashlib import sha256
from pathlib import Path
from statistics import mean
from itertools import product
import json, re

def get(path):
    return json.loads(Path(path+'.json').read_text())
def sha(value):
    return sha256(json.dumps(value,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
def ref(d):
    return [d[k] for k in ('id','version','base','filed','hash')]
def cue(d):
    if d['kind']==1:
        return 0
    text=re.match(r'^GuestOS .+? changes\. [^.]*\. (.+)$',d['text'],re.I)
    tail=text[1].lower() if text else ''
    if d['kind']!=2 or not d['commits'] or len(re.findall('[a-z]+',tail))<2 or tail.startswith('no listed change'):
        return 1
    action=re.search(r'\b(enable|activate|turn on)\b',tail)
    if not action:
        return 2
    return 1 if action.start() or re.search(r'\b(disable|deactivate|turn off|instead of|unless|do not enable)\b',tail) else 3

docs={d['id']:d for d in get('forecast87/notes')['list']}
events=get('paired102/events')
assert [r[0] for r in events]==list(docs)
stamp={i:int(n) if n else 10**30 for i,n in events}
ns=10**9
marks=[h*3600 for h in (0,6,12,24,48,72)]
def span(i):
    f=docs[i]['filed']
    first=(1+(f-18000)//86400)*86400+18000
    return first+(1 if first-f==86400 else 2)*86400,first+21*86400+25200
def linked(a,b):
    return bool(({a['version'],a['base']}-{None,''}) & {b['base'],b['version']})
def edge(row):
    i=row['id']
    d=docs[i]
    t,h=span(i)
    assert t==row['t'] and t*ns<=stamp[i] and h-t==(511-24*row['x'][2])*3600
    others=[p for p in docs.values() if p['version']!=d['version'] and d['filed']-86400<=p['filed']<t
            and linked(p,d) and t*ns<=stamp[p['id']]]
    assert [p['id'] for p in others]==row['peers']
    for p in others:
        if d['base']==p['version'] and cue(d)>1:
            return dict(role=2,cue=cue(d),parent=ref(p),child=ref(d))
    kids=[p for p in others if p['base']==d['version'] and cue(p)>1]
    if kids:
        c=min(kids,key=lambda k:(-cue(k),k['filed'],k['id']))
        return dict(role=1,cue=cue(c),parent=ref(d),child=ref(c))

def other(e):
    return e['child' if e['role']==1 else 'parent'][0]
def arrival(i,h):
    return str(stamp[i]) if stamp[i]<=h*ns else None
def slot(i,t,h):
    return sum(stamp[i]>=(t+k)*ns for k in marks)-1 if arrival(i,h) else 6
def mask(e,h):
    return int(stamp[e['parent'][0]]<=h*ns)+2*int(stamp[e['child'][0]]<=h*ns)
history=get('survival98/training')
lessons={}
model=[]
for row in sorted(history,key=lambda r:(r['t'],docs[r['id']]['filed'],r['id'])):
    e=edge(row)
    if not e or (e['role'],e['parent'][1]) in lessons:
        continue
    i=row['id']
    j=other(e)
    t,h=span(i)
    code=[e['role'],e['cue'],slot(i,t,h),slot(j,t,h)]
    lessons[e['role'],e['parent'][1]]={'id':i,'t':t,'h':h,'e':e,'self':arrival(i,h),'other':arrival(j,h),'code':code}
    model.append([len(model)+1,*code,mask(e,h)])
train=list(lessons.values())
old=get('survival98/input')
fixed=get('paired102/lock')
assert fixed['model']==model and sha(train)==fixed['memory']
assert len(history)==52 and len(lessons)==20
for path,digest in fixed['source'].items():
    assert sha256(Path(path).read_bytes()).hexdigest()==digest
assert sha([fixed['source'],fixed['phase101'],sha(train),model])==fixed['rule']

def predict(x):
    role,cue_id,j,seen,p,q,*exclude=x
    def calculate(step,match):
        pool=[(c,m) for idx,r,c,a,b,m in model if r==role and idx not in exclude and a>=step
              and (not match or (b<step)==seen)]
        def counts(data):
            return [sum(m==y for c,m in data) for y in range(4)]
        group=lambda data:[r for r in data if r[0]==cue_id]
        def rate(data):
            w=[2*n+1 if not (match and seen) or y&(3-role) else 0 for y,n in enumerate(counts(data))]
            return 10000*sum(v for y,v in enumerate(w) if y&role)//sum(w)
        def difference(data):
            return rate(group(data))-rate(data)
        relevant=group(pool)
        gap=difference(pool)
        stable=gap!=0 and all(gap*difference(pool[:k]+pool[k+1:])>0 for k in range(len(pool)))
        why=0 if not role else 1 if min(len(relevant),len(pool)-len(relevant))<2 else 3 if stable else 2
        delta=(1 if gap>0 else -1)*min(1000,abs(gap)//2) if why==3 else 0
        return [min(10000,max(q,p+delta)),why,rate(relevant),rate(pool),*counts(relevant),*counts(pool)]
    a,b,c=calculate(0,False),calculate(j,False),calculate(j,True)
    return [1,c[0],a[0],b[0],q,*c[1:],*a[1:4],*b[1:4]]

prior={(r['id'],r['j']):r for r in get('evidence101/records')}
equal={r['id']:r['tests'] for r in get('evidence101/report')['rows']}
records=[]
data={'train':train}
rows=[]
roles={}
for group in ('fresh','replay'):
    data[group]=[]
    for r in old[group]:
        i=r['id']
        t,h=span(i)
        assert (stamp[i]>=ns*t)==(r['d']>0)
        if r['d']<0:
            continue
        e=edge(r)
        role=e['role'] if e else 0
        roles[i]=role
        excluded=[]
        for idx,u in enumerate(train,1):
            a=u['e']
            assert u['h']<t
            if e and role==a['role'] and {e['parent'][1],e['child'][1]} & {a['parent'][1],a['child'][1]}:
                excluded.append(idx)
        checks=[]
        paths=None
        tests=[]
        for j,k in enumerate(marks):
            at=t+k
            if stamp[i]<at*ns:
                break
            v=prior[i,j]
            assert v['asOf']==at and v['evidence']['filing']==ref(docs[i])
            obs=str(stamp[other(e)]) if e and stamp[other(e)]<at*ns else None
            _,p,q,*_=v['answers'][0]
            x=[role,e['cue'] if e else 0,j,int(bool(obs)),p,q,*excluded]
            check=dict(id=i,j=j,asOf=at,previous=v['key'],other=obs,x=x)
            checks.append(check)
            key=f"{i}/{j}/"+sha([fixed['rule'],t,h,e,check])
            ans=predict(x)
            records.append(dict(id=i,j=j,key=key,x=x,answer=ans))
            if j==0 and e:
                paths=[[2*n+1 for n in ans[k:k+4]] for k in (12,8)]
            tests.append(dict(j=j,by=[equal[i][j]['by'][0],p,ans[2],ans[3],ans[1]],next=q,
                              tomorrow=int(stamp[i]<ns*(at+86400)),reason=ans[5]))
        data[group].append(dict(id=i,t=t,h=h,e=e,checks=checks))
        rows.append(dict(id=i,y=int(stamp[i]<=ns*h),mask=mask(e,h) if e else None,
                         exposure=int(stamp[other(e)]<ns*(t+43200)) if role==1 else None,paths=paths,tests=tests))
assert data==get('paired102/input') and records==get('paired102/records')
csv=lambda v:','.join(map(str,v))
wire='SSGI102 '+fixed['rule']+'\n'+''.join(csv(a)+'\n' for a in model)
wire+=''.join(a['key']+' '+csv(a['x'])+' '+csv(a['answer'])+'\n' for a in records)
assert wire==get('paired102/opening')['wire']
assert sha256(wire.encode()).hexdigest()==get('paired102/manifest')['checkpoint']
report=get('paired102/report')
assert rows==report['rows']
def loss(r,k):
    return mean((a['by'][k]/10000-r['y'])**2 for a in r['tests'])
def same(x,y):
    assert abs(x-y)<1e-13,(x,y)
def verify(batch,summary):
    assert len(batch)==summary['n']
    tests=[t for r in batch for t in r['tests']]
    assert [sum(t['reason']==k for t in tests) for k in range(4)]==summary['reason']
    assert sum(t['by'][4]!=t['by'][1] for t in tests)==summary['changes']
    same(mean(mean((a['next']/10000-a['tomorrow'])**2 for a in r['tests']) for r in batch),summary['next'])
    for k,s in enumerate(summary['scores']):
        same(mean(loss(r,k) for r in batch),s['by'])
        for j,label in [(0,'first'),(2,'hour12')]:
            part=[r for r in batch if len(r['tests'])>j]
            assert len(part)==s[label]['n']
            for y,field in enumerate(('falseAlarms','misses')):
                assert [r['id'] for r in part if r['y']==y and (r['tests'][j]['by'][k]>=5000)!=y]==s[label][field]
    pairs=[r for r in batch if r['paths']]
    assert [sum(r['mask']==m for r in pairs) for m in range(4)]==summary['outcomes']
    for j in (0,1):
        errors=[]
        for r in pairs:
            w=r['paths'][j]
            errors.append(sum((v/sum(w)-(k==r['mask']))**2 for k,v in enumerate(w)))
        same(mean(errors),summary['jointLoss'][j])
    parents=[(r['exposure'],r['y']) for r in batch if r['exposure']!=None]
    assert [parents.count(k) for k in product((0,1),repeat=2)]==summary['cells']
    effects=[sum(y-b if x else b-y for (x,y),b in zip(parents,bits)) for bits in product((0,1),repeat=len(parents))]
    b=summary['bounds']
    assert (min(effects),max(effects),len(parents))==(b['lower'],b['upper'],b['n'])
verify(rows,report['all'])
for key,s in report['groups'].items():
    verify([r for r in rows if r['id'] in {q['id'] for q in data[key]}],s)
unseen=set(roles)
for family in report['families']:
    cluster={family['ids'][0]}
    while True:
        merged=cluster|{i for i in unseen if any(linked(docs[i],docs[j]) for j in cluster)}
        if cluster==merged:
            break
        cluster=merged
    assert cluster<=unseen and sorted(cluster)==family['ids']
    unseen-=cluster
    for k,label in [(1,'baseline'),(4,'paired')]:
        same(mean(loss(r,k) for r in rows if r['id'] not in cluster),family[label])
assert not unseen

# Post-hoc descriptive breakdown. These values never enter a prediction.
slices={}
for role,name in enumerate(('unlinked','parent','variant')):
    part=[r for r in rows if roles[r['id']]==role]
    earlier,paired=[mean(loss(r,k) for r in part) for k in (1,4)]
    slices[name]=dict(n=len(part),improved=sum(loss(r,4)<loss(r,1) for r in part),
                      worsened=sum(loss(r,4)>loss(r,1) for r in part),phase101=round(earlier,10),phase102=round(paired,10))
result=dict(records=len(records),subjects=len(rows),memory=len(model),checkpoint=sha256(wire.encode()).hexdigest(),
            connectedGroups=len(report['families']),exploratory=slices)
Path('build/102').mkdir(parents=True,exist_ok=True)
Path('build/102/independent.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print(result)

# Separate exploratory comparison. Check all direction and timing choices,
# including the ones that lost, using the reconstructed per-check predictions.
diagnostic=get('paired102/diagnostic')
assert diagnostic['postHoc'] and not diagnostic['eligibleForSelection']
for key,methods in diagnostic['results'].items():
    selected=rows
    if key in data:
        selected=[r for r in rows if r['id'] in {q['id'] for q in data[key]}]
    elif key!='all':
        omitted=report['families'][int(key[-1])-1]['ids']
        selected=[r for r in rows if r['id'] not in omitted]
    for k,method in enumerate(('early','waiting','paired'),2):
        for mask_id,scope in enumerate(('neither','parent','variant','both')):
            scores=methods[method][scope]
            def index(r):
                return k if roles[r['id']] & mask_id else 1
            same(mean(loss(r,index(r)) for r in selected),scores['by'])
            for j,label in [(0,'first'),(2,'hour12')]:
                waiting=[r for r in selected if j<len(r['tests'])]
                assert len(waiting)==scores[label]['n']
                for y,field in enumerate(('falseAlarms','misses')):
                    assert [r['id'] for r in waiting if r['y']==y and
                            (r['tests'][j]['by'][index(r)]>=5000)!=y]==scores[label][field]
print('Exploratory comparisons verified separately.')
