"""Supplementary context. Run only after the role predictions have been saved."""
from archive import work, raw, read, previous, check, save, json, Path, sys
from concurrent.futures import ThreadPoolExecutor
rows=[r for r in previous() if r[1] in ("RegisterKnownNeuron","DeregisterKnownNeuron") or r[0] in (137001,134921,138846)]
data=json.loads(Path("trace123/filings.json").read_bytes()) if "--verify" in sys.argv else json.loads((work/"filings.json").read_bytes())
soft=[[r["id"],"ExecuteNnsFunction","AddSnsWasm"] for r in data]
def history(row):
    i,a,b=row
    p=raw(row)
    ok=p["status"]=="EXECUTED"
    check(bool(p["executed_timestamp_seconds"])==ok,"status conflict")
    if b=="AddSnsWasm":return [i,p["status"]]
    x=p["payload"]
    n=x.get("id")
    if "KnownNeuron" in a:check(type(n)==str and n.isdecimal() and int(n)>0,"neuron ID")
    return dict(id=i,title=p["title"],action=b or a,status=p["status"],neuron=n,
                name=x["known_neuron_data"]["name"] if a=="RegisterKnownNeuron" else None)
with ThreadPoolExecutor(4) as pool:
    result=dict(cases=list(pool.map(history,rows)),status=list(pool.map(history,soft)))
save("history",result)
if "--verify" in sys.argv:
    check(result==json.loads(Path("trace123/history.json").read_bytes()),"filing history differs")
