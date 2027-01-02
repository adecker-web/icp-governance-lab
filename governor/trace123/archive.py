"""Read-only public Dashboard projection. Use from governor/. Only build/123 is written."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, re, subprocess, sys

work = Path("build/123")
cache = work/"archive"
cache.mkdir(parents=True,exist_ok=True)
v3 = Path("../benchmarks/v3")
def check(x, why):
    if not x: raise ValueError(why)
def save(name,data):
    (work/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n")
def get(suffix,name):
    p=cache/(name+".json")
    if "--refresh" not in sys.argv and p.exists(): return json.loads(p.read_bytes())
    buf=subprocess.check_output(["curl","-fsSL","--retry","3","--max-time","50",
        "https://ic-api.internetcomputer.org/api/v3/proposals"+suffix])
    data=json.loads(buf)
    p.write_bytes(buf)
    return data
def page(offset):
    rows=get("?limit=100&offset="+str(offset),"p"+str(offset))["data"]
    check(rows and all(a["proposal_id"]>b["proposal_id"] for a,b in zip(rows,rows[1:])),"page order")
    return rows
def scan(lo=139001,hi=145778):
    top=page(0)[0]["proposal_id"]
    check(top>=hi,"archive ends early")
    found={}
    def consume(rows):
        for r in rows:
            i=r["proposal_id"]
            if lo<=i<=hi:
                val=[i,r["action"],r.get("action_nns_function")]
                check(i not in found or found[i]==val,"disagreeing archive records")
                found[i]=val
    with ThreadPoolExecutor(4) as pool:
        for rows in pool.map(page,range(max(0,top-hi-5),top-lo+1,98)):consume(rows)
    for _ in range(6):
        missing=set(range(lo,hi+1))-found.keys()
        if not missing:break
        offset=max(0,page(0)[0]["proposal_id"]-max(missing)-15)
        consume(page(offset))
    check(len(found)==hi-lo+1,"incomplete later interval")
    return [found[i] for i in sorted(found)]
def previous():
    return sum([json.loads((v3/(w+"-key.json")).read_bytes()) for w in ["train","development","exam","repeat"]],[])
def raw(row):
    i,a,f=row
    p=get("/"+str(i),str(i))
    check([p["proposal_id"],p["action"],p["action_nns_function"]]==row,"filing action differs")
    return p
def project(row):
    p=raw(row)
    x=p["payload"]
    role=x["wasm"]["canister_type"]
    check(type(role)==int and 1<=role<=6,"unknown role")
    check(re.fullmatch("[0-9a-f]{64}",x["hash"]) and x["wasm"]["wasm"]==x["hash"],"declared and archived hash differ")
    skip=x.get("skip_update_latest_version",False)
    if skip is None:skip=False
    check(type(skip)==bool,"unexpected version flag")
    return dict(id=row[0],title=p["title"] or "",role=role,hash=x["hash"],skip=skip)
def read(later):
    rows=[r for r in previous()+later if r[1:] == ["ExecuteNnsFunction","AddSnsWasm"]]
    with ThreadPoolExecutor(4) as pool: return list(pool.map(project,rows))
if __name__=="__main__":
    training="--training" in sys.argv
    later=[] if training else scan()
    out=read(later)
    print("Later IDs",len(later),"publications",len(out),"later",sum(p["id"]>139000 for p in out))
    if "--verify" in sys.argv:
        check(not training and out==json.loads(Path("trace123/filings.json").read_bytes()),"archive differs")
    else:save("training" if training else "filings",out)
