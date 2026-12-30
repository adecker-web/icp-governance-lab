from pathlib import Path
import random,csv,collections
rows=list(csv.DictReader(open('model/features.csv')))
assert len({p['id'] for p in rows})==len(rows)
train=[p for p in rows if int(p['id'])<=145578]
test=[p for p in rows if int(p['id'])>145578]
assert train and test
random.Random(47).shuffle(train)
def field(raw):
    ids=list(map(int,raw.split()))
    assert 1<=len(ids)<=24 and all(0<=i<1024 for i in ids)
    return '{'+str(len(ids))+',{'+','.join(map(str,ids))+'}}'
def formatrow(p):
    assert 0<=int(p['route'])<5
    return '{'+p['id']+','+p['route']+',{'+field(p['title'])+','+field(p['summary'])+'}}'
with open('build/features.hpp','w') as o:
    for name,data in [('training',train),('holdout',test)]:
        print('constexpr Row '+name+'[]={',file=o)
        print(',\n'.join(map(formatrow,data)),file=o)
        print('};',file=o)
        print(name,len(data),collections.Counter(x['route'] for x in data))
