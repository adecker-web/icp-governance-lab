"""Independent scoring from the two previously published prediction files and the archive keys."""
from collections import Counter, defaultdict
from pathlib import Path
import json
import re
import sys

if not __debug__:
    sys.exit("Run with Python assertions enabled")
root = Path("../benchmarks/v3")
def load(p):
    return json.loads(p.read_bytes())
def normal(s):
    s = re.sub(r"\b(?:[a-z0-9]{5}-){2,}[a-z0-9]{1,5}\b"," pid ",s.lower(),flags=re.ASCII)
    s = re.sub(r"\b[0-9a-f]{7,}\b"," hex ",s,flags=re.ASCII)
    s = re.sub(r"\b(subnet|operator|provider):? [a-z0-9]{5}\b",r"\1 prefix",s,flags=re.ASCII)
    s = re.sub(r"\b[0-9]+\b"," num ",s,flags=re.ASCII)
    return re.sub("[^a-z0-9]+"," ",s).strip()

book=load(Path("blind122/results.json"))
audit=load(Path("blind122/audit.json"))
seen,phrases=defaultdict(Counter),defaultdict(Counter)
totals=[]
used=set()
for name,lo,hi,count in [("train",134001,135200,847),("development",135201,135800,467),
                         ("exam",137001,138000,829),("repeat",138001,139000,893)]:
    text=load(root/(name+"-titles.json"))
    key=load(root/(name+"-key.json"))
    assert len(text)==len(key)==count
    actual=[]
    for (i,t),(j,action,fn) in zip(text,key,strict=True):
        assert i==j and i not in used and lo<=i<=hi
        assert action!="ManageNeuron" and (action=="ExecuteNnsFunction")==bool(fn)
        actual.append(fn or action)
        used.add(i)
    if name in ("exam","repeat"):
        second=name=="repeat"
        p=load(root/("repeat-predictions.json" if second else "predictions.json"))
        labels=p["names"] if second else p["design"]["labels"]
        assert labels[0]=="Defer" and len(set(labels))==len(labels)
        rows=[]
        for (i,t),r,a in zip(text,p["predictions"],actual,strict=True):
            assert i==r[0] and len(r)==14
            norm=normal(t)
            novel,unseen=int(norm not in phrases),int(t not in seen)
            assert r[2:4]==[novel,unseen]
            y=labels.index(a) if a in labels else -1
            assert y!=0 and all(0<=v<len(labels) for v in r[10:])
            if second:
                learned=phrases.get(norm,{})
                one=labels.index(next(iter(learned))) if len(learned)==1 else 0
                assert [one,int(len(learned)>1)]==r[5:7]
                assert r[13] in [0,one,r[12]]
            rows.append([i,novel,unseen,*r[10:],y,r[13] if y==r[13] else 0])
        assert rows==book["second" if second else "first"]
        for group in range(4):
            subset=[r for r in rows if [True,r[2],r[1],not r[1]][group]]
            for j in range(4):
                ok=sum(r[3+j]==r[7] for r in subset)
                wrong=sum(r[3+j]!=r[7] and r[3+j]!=0 for r in subset)
                totals.append([group,j,len(subset),ok,wrong,len(subset)-ok-wrong])
    for (_,s),op in zip(text,actual,strict=True):
        seen[s][op]+=1
        phrases[normal(s)][op]+=1
assert totals==book["summary"]
for label,records in [("raw",seen),("normalized",phrases)]:
    loss=sum(sum(c.values())-max(c.values()) for c in records.values())
    assert len(records)==audit[label]["distinct"] and loss==audit[label]["lost"]
    assert audit[label]["records"]==len(used)==3036
    assert len(audit[label]["conflicts"])==sum(len(c)>1 for c in records.values())
print("Python matched both exact, wrong and deferred counts, all 32 slices, novelty flags and collision bounds")
