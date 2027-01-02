"""Supplementary historical context only. Never an input to prospective decisions."""
from pathlib import Path
from hashlib import sha256
import json, subprocess, sys

root = Path("build/112")
root.mkdir(parents=True, exist_ok=True)
def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()

def read(i):
    url = f"https://ic-api.internetcomputer.org/api/v3/proposals/{i}"
    raw = (root/f"case{i}.json").read_bytes() if "--cached" in sys.argv else subprocess.check_output(
        ["curl","-fsSL","--retry","2","--max-time","45",url])
    row = json.loads(raw)
    assert row["proposal_id"] == i
    return row

def extract(row):
    i, kind, status = [row[k] for k in ("proposal_id","action","status")]
    payload, title, summary = [row[k] for k in ("payload","title","summary")]
    tally = row["latest_tally"]
    yes,no = int(tally["yes"]),int(tally["no"])
    assert min(yes,no)>=0 and yes+no>0
    out = dict(id=i,action=kind,status=status,yes=str(yes),no=str(no),decided=row["decided_timestamp_seconds"])
    assert status in ("EXECUTED","REJECTED")
    assert bool(row["executed_timestamp_seconds"]) == (status=="EXECUTED")
    if kind == "Motion":
        assert set(payload)=={"motion_text"}
        fields = [payload["motion_text"]]
    elif kind == "InstallCode":
        assert i == 143733 and "banner in the swap participation modal" in summary
        fields = [payload["canister_id"],payload["wasm_module_hash"]]
        assert fields == [refs[i]["canister"],refs[i]["wasm"]]
    else:
        assert kind=="UpdateCanisterSettings" and i==144030
        assert set(payload)=={"canister_id","settings"}
        canister = payload["canister_id"]
        settings = {k:v for k,v in payload["settings"].items() if v is not None}
        assert settings=={"memory_allocation":10*2**30} and canister=="mxzaz-hqaaa-aaaar-qaada-cai"
        assert canister in summary and "10_737_418_240" in summary
        return {**out,"canister":canister,"bytes":settings["memory_allocation"]}
    digest=sha256(encode([i,title,summary,*fields])).hexdigest()
    assert refs[i]["digest"]==digest
    return {**out,"digest":digest}

refs = {r["id"]:r for f in ("policy","mandates") for r in json.loads(Path("proof112/"+f+".json").read_bytes())}
outcomes = [extract(read(i)) for i in (141307,143662,143733,144030,144151,144944)]
(root/"outcomes.json").write_bytes(encode(outcomes)+b"\n")
print("Checked five source digests and one settings payload against the dashboard archive.")
