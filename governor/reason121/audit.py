"""Independently read the text, fit the corrections and score the exact saved edition."""
from pathlib import Path
import hashlib
import json
import re
import sys

if not __debug__:
    sys.exit("Enable Python assertions")
def load(path):
    return json.loads(Path(path + ".json").read_bytes())

spec = load("reason121/reader")
facts = load("reason121/sources")
fixture = load("build/121/cases")
saved = load("reason121/results")
assert len(facts) == 7
assert len(fixture["cases"]) == len(fixture["key"]) == len(fixture["index"]) == 385
for name, digest in load("reason121/lock")["files"].items():
    assert hashlib.sha256(Path(name).read_bytes()).hexdigest() == digest, name
initial = [(set(s.split()), i) for i,s in enumerate(spec["initial"])]
development = [(set(s.split()), i) for i,s in enumerate(spec["development"])]
def choose(terms, samples):
    pairs = [(len(terms & t), k) for t,k in samples]
    hit = max(pairs)[0]
    labels = {k for n,k in pairs if n == hit}
    return labels.pop() if hit and len(labels) == 1 else -1

trained = initial + [(s,k) for s,k in development if choose(s,initial) != k]
assert saved["training"] == [[k,choose(s,initial),choose(s,trained)] for s,k in development]
def evaluate(row):
    def defer(code):
        return [-1,-1,0,0,0,0,code]
    k = next(j for j,v in enumerate(facts) if v["id"] == row["id"])
    source = facts[k]
    if row["source"] != dict(id=source["id"],digest=source["digest"]):
        return defer(1)
    prefix = source["target"] + " | "
    claim = row["claim"]
    if not claim.startswith(prefix) or claim.count(" = ") != 1:
        return defer(2)
    field, value = claim[len(prefix):].split(" = ")
    if not re.fullmatch("[a-z]+( [a-z]+){1,5}", field) or len(value.split(" ")) != 2:
        return defer(2)
    amount, unit = value.split()
    if unit == "GiB" and k == 4:
        amount,unit = str(int(amount) << 30),"bytes"
    if unit == "percent" and k == 5:
        amount,unit = str(int(amount)*100),"bp"
    if unit != source["unit"]:
        return defer(3)
    equal = amount == str(source["x"] * source["y"])
    result = 2 if equal else 1
    a,b = spec["fields"][k]
    parsed = field in {x+" "+y for x in a for y in b}
    strict = result if parsed else 0
    left,right = (choose(set(field.split()),examples) for examples in [initial,trained])
    return [left,right,result if right==k else 0,strict if left==k else 0,
            strict if right==k else 0,strict,4 if not parsed else 5 if right!=k else 0]

rows = [evaluate(r) for r in fixture["cases"]]
assert saved["rows"] == rows
# Cross-check the answer distribution by variant and the complete factorial grid.
grid = [[i,j,k] for i in range(7) for j in range(5) for k in range(11)]
assert fixture["index"] == grid
assert fixture["key"] == [2,1,0,0,0,0,0,0,0,0,0]*35
def score(ids):
    def report(col):
        pairs = [(rows[i][col],fixture["key"][i]) for i in ids]
        return [len(ids),sum(x==y for x,y in pairs),sum(y==2 for _,y in pairs),
                pairs.count((2,2)),sum(x==2 and y!=2 for x,y in pairs),
                sum(x==1 for x,_ in pairs),sum(x==0 for x,_ in pairs)]
    return list(map(report,range(2,6)))

assert score(range(385)) == saved["summary"]
groups = list(dict.fromkeys(v["family"] for v in facts))
for family, totals in zip(groups,saved["families"],strict=True):
    assert score([i for i,(k,_,_) in enumerate(grid) if facts[k]["family"]==family]) == totals
print("Python matched 385 text decisions for each of four methods and all family totals")
