"""Independent offline reconstruction using the pinned projections only."""
import json, re
from pathlib import Path
from fractions import Fraction
root=Path("trace123")
def load(f): return json.loads((root/(f+".json")).read_bytes())
F,O,H,B,R=[load(x) for x in ("filings","observations","history","releases","results")]
def check(x):
    if not x: raise ValueError("Independent replay failed")
def features(s):
    t=re.findall("[a-z0-9]+",re.sub(r"\b[0-9a-f]{7,}\b","sha",s.lower()))
    return set(t)|set(zip(t,t[1:]))
def reader(title):
    x=features(title)
    scores=[(int(10000*Fraction(2*len(x&z),max(1,len(x)+len(z)))),k) for z,k in book]
    best=max(t[0] for t in scores)
    winners=set(k for v,k in scores if v==best)
    return winners.pop() if len(winners)==1 and best>=7500 else 0
book=[(features(f["title"]),f["role"]) for f in F if f["id"]<=139000]
roles="defer root governance ledger swap archive index".split()
files=["","sns-root-canister","sns-governance-canister","ic-icrc1-ledger","sns-swap-canister","ic-icrc1-archive","ic-icrc1-index-ng"]
status=dict(H["status"])
steps=O["steps"]
check(len(steps)==len(set(map(tuple,steps))))
transitions={}
for j,(old,new) in enumerate(zip(steps,steps[1:]),1):
    diff=[k for k in range(6) if old[k]!=new[k]]
    check(len(diff)==1)
    k=diff[0]
    transitions.setdefault((k+1,new[k]),[]).append(j)
programs=[]; enrolled=set()
for f,b,o in zip(F,B,O["programs"],strict=True):
    i,k,h,t=f["id"],f["role"],f["hash"],f["title"]
    check(i==b["id"]==o["id"])
    n,w=o["nns"],o["library"]
    direct=0 if not n or n.get("withheld") else (1 if n["id"]==i and n["role"]==k and n["digest"]==h==n["declared"] and n["skip"]==f["skip"] and n["title"]==t and n["action"]=="AddSnsWasm" and n["source"] in (None,i) and n["bytes"]>0 else -1)
    manifest=0 if not b["expected"] or not b["manifest"] else (1 if b["expected"]==h and b["file"]==files[k]+".wasm.gz" and b["revision"].startswith(t.split()[-1]) else -1)
    library=0 if not w else 1 if w["role"]==k and w["digest"]==h and w["source"]==i and w["bytes"]>0 and (direct!=1 or w["bytes"]==n["bytes"]) else -1
    pre=min(direct,manifest)
    traced=int(pre==library==1 and status[i]=="EXECUTED")
    if traced:enrolled.add(i)
    entries=transitions.get((k,h),[])
    step=entries[0] if len(entries)==1 else -1 if entries else 0
    span=0
    if step>0:
        for version in steps[step:]:
            if version[k-1]!=h:break
            span+=1
    copies=sum(m["role"]==k and m["hash"]==h for m in O["machines"])
    rule=next((j for j,r in enumerate(roles) if t.lower().startswith("publish sns "+r+" wasm ")),0)
    programs.append([i,k,rule,reader(t),direct,manifest,library,int(not f["skip"]),step,int(status[i]=="EXECUTED"),
        span,int(bool(w and w["digest"]==h)),pre,traced,copies,int(bool(traced and not f["skip"] and step>0))])
check(programs==R["files"])
installs=[]
for j,m in enumerate(O["machines"]):
    check(m["id"]==O["sample"][j//5][j%5] and m["role"]==[1,2,3,4,6][j%5])
    ids=[r["id"] for r in F if r["role"]==m["role"] and r["hash"]==m["hash"]]
    source=ids[0] if len(ids)==1 else 0
    installs.append([j//5,m["role"],int(bool(m["hash"])),source,int(source in enrolled)])
check(installs==R["installs"])
mapping=dict(O["dir"]["members"])
cases=[]
for r,old in zip(H["cases"],O["previous"],strict=True):
    check(old is None)
    k=["Motion","RegisterKnownNeuron","DeregisterKnownNeuron","UpdateFirewallRules","AddFirewallRules"].index(r["action"])
    name=mapping.get(r["neuron"])
    current=0 if r["neuron"] is None else 1 if name is None else 2 if name==r["name"] else 3
    cases.append([r["id"],k,int(r["status"]=="EXECUTED"),0,current])
check(cases==R["cases"])
def score(rows):
    return [sum(col) for col in zip(*[[1,r[1]==r[2],r[1]==r[3],r[4]==1,r[5]==1,r[12]==1,r[12]==-1,
        r[6]==1,r[13],r[15],r[9],r[11] and not r[9],r[8]>0] for r in rows])]
check(R["summary"]==[score(programs),score([r for r in programs if r[0]>139000]),
    [len(installs),sum(m[2] for m in installs),sum(m[4] for m in installs),len(cases),0,sum(r[1]==1 and not r[2] and r[4]==2 for r in cases)]])
print("Python reproduced",len(programs),"publication rows,",len(installs),"module observations,",len(cases),"other decisions and all totals.")
