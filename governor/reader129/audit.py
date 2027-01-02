"""Independent integer audit of queue bounds, cutoff times and all observed outcomes."""
from pathlib import Path
import json,collections
load=lambda name:json.loads((Path('reader129')/(name+'.json')).read_bytes())
result=load('results')
summary=result['summary']
offset=0
for field,methods in [('files',3),('tests',4),('extra',4)]:
    rows=result[field]
    for k in range(methods):
        ranked=[(t[7+2*k+j],t[5+j],j) for t in rows for j in (0,1)]
        budget=len(ranked)//4
        assert len(set(t[1] for t in ranked))==len(ranked)
        def hits(mode):
            ordered=sorted(ranked,key=lambda t:(-t[0],mode*t[2] if mode else t[1]))
            return sum(t[2] for t in ordered[:budget])
        diffs=[t[8+2*k]-t[7+2*k] for t in rows]
        wins=sum(v>0 for v in diffs)
        losses=sum(v<0 for v in diffs)
        selected=hits(0)
        assert [len(rows),wins,losses,diffs.count(0),selected,budget-selected,hits(1),hits(-1)]==summary[offset]
        offset+=1
assert offset==11
for k in range(3):
    ranks=[t[14+k] for t in result['files']]
    assert [ranks.count(1),sum(1000000//i for i in ranks)]==summary[offset+k]
s=load('timeline')
ticks=14*24*60*60
events=[];reasons=collections.Counter()
for i,area,filed,done,digest,rev,n,h in s['rows']:
    if not rev or not n:reasons['noNote']+=1;continue
    if done==0:reasons['unexecuted']+=1;continue
    if done+ticks>s['cut']:reasons['incomplete']+=1;continue
    later=min(((r[3],r[0]) for r in s['rows'] if r[1]==area and r[4]!=digest and done<r[3]<=done+ticks),default=(0,0))
    events.append([i,area,filed,done,int(h/n>=.25),int(later[1]!=0),later[1],rev])
rebuilt=[]
for row in events:
    past=[p for p in events if p[3]<row[2]-ticks and p[-1]!=row[-1]]
    target=[p for p in past if p[1]==row[1]]
    if len(target)<5:reasons['warmup']+=1;continue
    counts=[];prob=[]
    for subset in (past,target,[p for p in target if p[4]==row[4]]):
        y=sum(p[5] for p in subset);n=len(subset)
        counts.extend([y,n]);prob.append(10000*(y+1)//(n+2))
    rebuilt.append(row[:7]+counts+[max(p[3] for p in past)+ticks]+prob)
assert result['paths']==rebuilt
assert [reasons[k] for k in ('noNote','unexecuted','incomplete','warmup')]==summary[16][22:26]
assert [len(rebuilt),sum(r[5] for r in rebuilt)]+[sum((r[k]-10000*r[5])**2 for r in rebuilt) for k in (14,15,16)]==summary[14]
assert len(rebuilt)+sum(reasons.values())==len(s['rows'])
print('All 11 queue results and tie intervals, three retrieval totals and',len(rebuilt),'historical outcomes agree.')
