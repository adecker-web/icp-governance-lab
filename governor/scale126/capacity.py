"""Make the allocation change only in an ignored copy. Leave the original trainer intact."""
import json
import os
from pathlib import Path
import hashlib
import subprocess
import sys

width = int(sys.argv[1])
assert width in (256, 8204, 8256, 11200)
out = Path("build/126") / str(width)
out.mkdir(exist_ok=True, parents=True)
source = Path("../src/model.hpp").read_text()
assert source.count("static_assert(MAX_D<=8256);") == 1
(out / "dense.hpp").write_text(source.replace("static_assert(MAX_D<=8256);", "static_assert(MAX_D<=11200);"))
examples = json.loads(Path("../data/lm-train.json").read_text())[:2]
assert examples == [[2, 161, 141], [98, 11, 19]]
(out / "samples.hpp").write_text("static constexpr unsigned triples[2][3]=" +
                                 json.dumps(examples).replace("[", "{").replace("]", "}") + ";\n")
common = ["-std=c++20", "-O3", "-ffp-contract=off", "-fno-exceptions", "-fno-rtti",
          "-DWIDTH_LIMIT=" + str(width), "-I" + str(out), "scale126/capacity.cpp"]
subprocess.run([os.environ.get("CXX", "g++"), *common, "-o", out / "reference"], check=True)
with (out / "steps.txt").open("wb") as f:
    proc = subprocess.Popen([out / "reference"], stdout=subprocess.PIPE, stderr=f)
    digest = hashlib.file_digest(proc.stdout, "sha256").hexdigest()
    assert proc.wait() == 0
steps = [list(map(int, line.split())) for line in (out / "steps.txt").read_text().splitlines()]
assert len(steps) == 2
ref = dict(width=width, parameters=(8 * width + 2050) * width, steps=steps, sha256=digest)
(out / "reference.json").write_text(json.dumps(ref) + "\n")
print("Original trainer", ref, flush=True)
for target in ("local", "pocket"):
    extra = ["-DPOCKET"] if target == "pocket" else []
    subprocess.run(["zig", "c++", "-target", "wasm32-freestanding", *extra, *common,
                    "-nostdlib", "-fno-builtin", "-fno-stack-protector", "-Wl,--no-entry", "-Wl,--export-memory",
                    "-Wl,-z,stack-size=262144", "-Wl,--strip-all", "-o", out / (target + ".wasm")], check=True)
subprocess.run(["node", "scale126/capacity.mjs", str(width)], check=True)
