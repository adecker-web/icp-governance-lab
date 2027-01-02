"""Compare the actual compressed release output with two frozen NNS payload digests."""
from pathlib import Path
import gzip
import hashlib
import json
import sys

BASE = Path(__file__).resolve().parents[1] / "trace123"
REVISION = "2407385056dbcd1d5eb15b84a9c0cd5f511ff997"
TARGET = "sns-root-canister.wasm.gz"


def compare(sha, size):
    filings = {p["id"]: p["nns"] for p in json.loads((BASE / "observations.json").read_bytes())["programs"]}
    published = {p["id"]: p for p in json.loads((BASE / "releases.json").read_bytes())}
    matches = {}
    for key in (137919, 137920):
        p, r = filings[key], published[key]
        if (p["role"], p["declared"], r["file"], r["revision"]) != (1, p["digest"], TARGET, REVISION):
            raise ValueError("filing identity or payload mismatch")
        matches[str(key)] = sha == p["digest"] and size == p["bytes"]
        if r["expected"] != sha:
            raise ValueError("build differs from published Root release")
    if matches != {"137919": False, "137920": True}:
        raise ValueError("unexpected comparison result")
    return matches


if __name__ == "__main__":
    artifact = Path(sys.argv[1])
    raw = artifact.read_bytes()
    wasm = gzip.decompress(raw)
    if not wasm.startswith(b"\0asm\x01\0\0\0"):
        raise ValueError("invalid Wasm header")
    digest = hashlib.sha256(raw).hexdigest()
    print(json.dumps(dict(revision=REVISION, target=TARGET, bytes=len(raw), sha256=digest,
                          moduleSha256=hashlib.sha256(wasm).hexdigest(), matches=compare(digest, len(raw)))))
