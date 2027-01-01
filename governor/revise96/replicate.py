"""Independent integer implementation for archive checks and the optional publisher."""
import json
import re
from collections import defaultdict
from hashlib import sha256
from pathlib import Path

def read(name):
    return json.loads(Path(name+'.json').read_bytes())

def extract(row):
    """Rebuild the release extract from the first filing, preserving the original text limit."""
    ident, filed, kind, title, summary, url, payload = row
    if kind != 'elect':
        raise ValueError('Expected election')
    match = re.search(r'release-\d{4}-\d\d-\d\d\\?_\d\d-\d\d-([\w-]+)',summary,re.I|re.ASCII)
    flavor = match[1] if match else 'other'
    notes = []
    for line in summary.split('\n'):
        link = re.search(r'/commit/[a-f0-9]+\)',line)
        if link:
            notes.append(re.split(r'\(\[#\d+\]',line[link.end():],1)[0].strip())
    names = []
    for note in notes:
        if ':' in note:
            name = re.sub(r'[^\w ,()-]','',note.split(':')[0],flags=re.ASCII).strip()
            if name and name not in names:
                names.append(name)
    first = re.sub('^.{1,32}?: ','',notes[0]) if notes else ''
    text = ' '.join(['GuestOS',re.sub('[-_]',' ',flavor),str(len(notes))+' changes.',
                     ', '.join(names[:3])+'.',first or 'No listed change.'])
    text = re.sub(' +',' ',re.sub('[^A-Za-z .,-]+',' ',text))[:138].strip()
    raw = json.dumps([title,summary,url,payload],separators=(',',':'),ensure_ascii=False).encode()
    return dict(id=ident,version=payload['replica_version_to_elect'],filed=filed,
                kind=1 if flavor=='base' else 0 if flavor=='other' else 2,
                commits=len(notes),text=text,hash=sha256(raw).hexdigest())

def cue(doc):
    if doc['kind']==1:
        return 0
    text=doc['text'].lower()
    part=text.partition(' changes. ')[2].partition('. ')[2]
    if doc['kind']!=2 or not doc['commits'] or len(re.findall('[a-z]+',part))<2 or part.startswith('no listed change'):
        return 1
    act=re.search(r'\b(enable|activate|turn on)\b',part)
    if not act:
        return 2
    conflict=re.search(r'\b(disable|deactivate|turn off|instead of|unless|do not enable)\b',part)
    return 1 if act.start()!=0 or conflict else 3

def fit(train):
    buckets=defaultdict(list)
    for _,c,g,y in train:
        buckets[c,g].append(y)
    return [[c,g,10000*sum(a)//len(a),len(a)] for (c,g),a in buckets.items()]

def score(model,x):
    p,c,flags,near,target=x
    if any(type(v)!=int or not 0<=v<=limit for v,limit in zip(x,[10000,3,15,52,3],strict=True)):
        return [[0]]
    if flags//4!=[0,1,0,2][target]:
        return [[0]]
    a=[r[2] for r in model if r[0]==c]
    n=len(a)
    def estimate(values):
        return (sum(values)+2*p)//(2+len(values))
    q=estimate(a)
    trials=[q]+[estimate(a[:j]+a[j+1:]) for j in range(n)]
    flip=[(p>=5000)!=(t>=5000) for t in trials]
    conditions=[c==0,c==1,flags%4!=0,target!=0,not near,n<3,not flip[0],not all(flip)]
    reason=next((j+1 for j,v in enumerate(conditions) if v),0)
    raw,final=(p,p) if reason else (q,q+(5000-q)//4)
    return [[1,raw,final,reason],[n,sum(a),q,min(trials),max(trials)]]

def paths(model,code,context):
    for i,row in enumerate(context['options']):
        yield score(model,[row[3],code,row[4]%16,row[5],i%4])
