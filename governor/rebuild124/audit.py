"""Replay all scores from the original projections with sets and exact rational comparisons."""
from fractions import Fraction
from pathlib import Path
import json

def get(name):
    return json.loads(Path(name + ".json").read_bytes())

filings = get("trace123/filings")
obs = get("trace123/observations")
program = {r["id"]: r for r in get("rebuild124/programs")}
output = get("rebuild124/results")
builds = get("rebuild124/builds")
train = []
clean = []
files = []
tests = []


def classify(rows, methods):
    def overlap(x):
        return Fraction(2 * len(x & methods), len(x) + len(methods))
    candidates = [(overlap(x), role) for x, role in rows]
    best = max(c for c, _ in candidates)
    tied = {v for c, v in candidates if c == best}
    return (tied.pop() if len(tied) == 1 and best >= Fraction(3, 4) else 0), int(10000 * best)


for f, n, r in zip(filings, obs["programs"], get("trace123/releases"), strict=True):
    pid, role = f["id"], f["role"]
    assert pid == n["id"] == r["id"]
    if pid not in program:
        assert not n["nns"]
        files.append([pid, role, 0, 0, 0, 0, 0, 0])
        continue
    p = program[pid]
    assert p["digest"] == f["hash"] == n["nns"]["digest"] == n["nns"]["declared"]
    assert p["bytes"] == n["nns"]["bytes"] and role == n["nns"]["role"]
    rev = 1 if p["revision"] == r["revision"] else -1
    did = 1 if p["service"] == p["source"] else -1
    compiled = 0
    for b in builds:
        if (r["revision"], r["file"]) == (b["revision"], b["target"]):
            compiled = 1 if (b["sha256"], b["bytes"], b["moduleSha256"]) == (p["digest"], p["bytes"], p["module"]) else -1
    files.append([pid, role, 1, rev, did, compiled, min(rev, did, compiled or 1), int(rev == did == compiled == 1)])
    methods = set(p["exports"])
    if pid <= 139000:
        train.append((methods, role))
        if rev == did == 1:
            clean.append((methods, role))
    else:
        near, score = classify(train, methods)
        heading = ["", "Root", "Governance", "Ledger", "Swap", "Archive", "Index"].index(f["title"].split()[2])
        tests.append([pid, role, near if score == 10000 else 0, near, score, classify(clean, methods)[0], heading])

assert files == output["files"] and tests == output["tests"]
steps = [tuple(s) for s in obs["steps"]]
edges = dict(zip(steps, steps[1:]))
for pid, slot, duplicate, position, depth in output["paths"]:
    key = (program[pid]["digest"], *steps[slot-1][1:])
    assert (key[0] in key[1:]) == duplicate
    assert position == (steps.index(key) if key in steps else -1)
    visited = set()
    while key in edges:
        assert key not in visited
        visited.add(key)
        key = edges[key]
    assert depth == len(visited)
print("Python verified", len(files), "files,", len(tests), "reader trials and both branches")

sample = get("../benchmarks/v5/sample")
extra = []
for i, item in enumerate(get("rebuild124/distributions")):
    slot, role = divmod(i, 6)
    assert item["revision"] == sample[slot]["revision"] and item["role"] == role + 1
    assert item["expected"] == item["digest"]
    methods = set(item["exports"])
    near, score = classify(train, methods)
    extra.append([sample[slot]["id"], role+1, near if score == 10000 else 0, near, score, classify(clean, methods)[0], 1])
assert extra == output["extra"]
assert len(extra) == 36 and len({tuple(r[1:]) for r in extra}) == 6
print("Python verified the separate 36-file check")
