"""Project public NNS history to separate text and action records. No vote or status data."""
import argparse
import json
import subprocess
import time
from pathlib import Path

ranges = {"train":(134001,135200), "development":(135201,135800), "exam":(137001,138000)}
out = Path("build/122")
def require(ok, note):
    if not ok:
        raise ValueError(note)

def page(offset):
    endpoint = "https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset="
    raw = subprocess.check_output(["curl","--retry","3","-fsSL","--max-time","50",endpoint+str(offset)])
    rows = json.loads(raw)["data"]
    require(rows and all(a["proposal_id"]>b["proposal_id"] for a,b in zip(rows, rows[1:])), "Unordered archive")
    return rows

def project(row):
    if row["action"]=="ManageNeuron" or row.get("topic")=="TOPIC_NEURON_MANAGEMENT":
        return None
    title, action = row.get("title") or "",row["action"]
    fn = row.get("action_nns_function")
    require(isinstance(title,str) and isinstance(action,str) and action, "Missing title or action schema")
    require(bool(fn)==(action=="ExecuteNnsFunction"),"Check typed NNS function")
    return (title,action,fn)

def fetch(name):
    lo, hi = ranges[name]
    offset=max(0,145778-hi-5)
    found={}
    for _ in range(32):
        rows=page(offset)
        top=rows[0]["proposal_id"]
        for r in rows:
            i=r["proposal_id"]
            if lo<=i<=hi:
                item=project(r)
                require(i not in found or item==found[i],"Inconsistent repeated ID")
                found[i]=item
        missing=set(range(lo,hi+1))-found.keys()
        if not missing:
            break
        offset=max(0,offset+top-max(missing)-5)
        time.sleep(.25)
    require(not missing,"Non-contiguous source window")
    text=[]; key=[]
    for i,record in sorted(found.items()):
        if record is None:
            continue
        title,action,fn=record
        text.append([i,title])
        key.append([i,action,fn])
    return text,key

def main():
    p=argparse.ArgumentParser()
    p.add_argument("window",choices=ranges)
    p.add_argument("--verify",action="store_true")
    a=p.parse_args()
    out.mkdir(parents=True,exist_ok=True)
    rows=fetch(a.window)
    for suffix,data in zip(["titles","key"],rows):
        path=a.window+"-"+suffix+".json"
        raw=(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n").encode()
        if a.verify:
            require((Path("../benchmarks/v3")/path).read_bytes()==raw,"Archive differs for "+path)
        else:
            (out/path).write_bytes(raw)
    print(a.window, len(rows[0]), "public filings")
if __name__=="__main__":
    main()
