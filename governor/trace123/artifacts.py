"""Supplementary release check prompted by the repeated digest. Download only manifest text.
The release URLs are fixed. No proposal-supplied link or command is executed."""
import hashlib, re, subprocess, sys
from archive import work, get, json, Path, check, save, ThreadPoolExecutor
names=[None,"sns-root-canister","sns-governance-canister","ic-icrc1-ledger","sns-swap-canister","ic-icrc1-archive","ic-icrc1-index-ng"]
def source(r):
    p=get("/"+str(r["id"]),str(r["id"]))
    t,s=p["title"],p["summary"]
    check(t==r["title"],"different archived title")
    short=t.split()[-1]
    rev={v for v in re.findall(r'https://github\.com/dfinity/ic/tree/([a-f0-9]{40})\b',s) if v.startswith(short)}
    files=re.findall(r'sha256sum [^\n]*/([A-Za-z0-9_-]+\.wasm\.gz)\b',s)
    check(len(rev)==len(files)==1 and re.fullmatch("[0-9a-f]{7,40}",short),"ambiguous build identity")
    return (r["id"],rev.pop(),files[0])
def manifest(revision):
    path=work/(revision+".sum")
    if not path.exists() or "--refresh" in sys.argv:
        url="https://download.dfinity.systems/ic/"+revision+"/canisters/SHA256SUMS"
        proc=subprocess.run(["curl","--retry","2","--max-time","45","-fsSL",url],capture_output=True)
        if proc.returncode: return None
        path.write_bytes(proc.stdout)
    data=path.read_bytes()
    items=re.findall(r'^([a-f0-9]{64})[ \t]+\*?(\S+)$',data.decode(),re.M)
    check(items and len(items)==len(set(k for h,k in items)),"bad release manifest")
    return hashlib.sha256(data).hexdigest(),{name:h for h,name in items}
rows=json.loads(Path("trace123/filings.json").read_bytes())
src=[source(r) for r in rows]
revs=sorted(set(r for _,r,_ in src))
with ThreadPoolExecutor(4) as pool: manifests=dict(zip(revs,pool.map(manifest,revs)))
records=[]
for (i,r,f),row in zip(src,rows):
    entry=manifests[r]
    records.append(dict(id=i,revision=r,file=f,manifest=entry and entry[0],expected=entry and entry[1].get(f)))
save("releases",records)
print("Manifests",len(revs),"missing",sum(v is None for v in manifests.values()))
for p,r in zip(records,rows):
    if p["expected"]!=r["hash"] or names[r["role"]]+".wasm.gz"!=p["file"]: print(p["id"],p["file"],(p["expected"] or "-")[:12],r["hash"][:12])
if "--verify" in sys.argv:
    check(records==json.loads(Path("trace123/releases.json").read_bytes()),"release records differ")
