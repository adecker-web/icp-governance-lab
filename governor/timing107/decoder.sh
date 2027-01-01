#!/usr/bin/env bash
# Optional diagnostic, outside the certified policy. Run in governor/.
set -euo pipefail
base="$PWD"
mkdir -p build/107
work=$(mktemp -d "$base/build/107/decoder.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
cd "$work"
mkdir -p build/p5 specialist
for f in q4.bin positions.hpp vocab.bin;do ln -s "$base/build/p5/$f" build/p5;done
sha256sum -c - <<'SUM'
bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285  build/p5/q4.bin
60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5  build/p5/positions.hpp
cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33  build/p5/vocab.bin
SUM
cp "$base"/specialist/{cases.py,*.hpp,adapter.csv,weights.S,native.cpp,restore.py} specialist/
python3 specialist/cases.py
python3 specialist/restore.py
g++ -c -o model.o specialist/weights.S
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-6}" OPENBLAS_NUM_THREADS=1
g++ -std=c++20 -O3 -msse4.1 -ffp-contract=off -fopenmp specialist/native.cpp model.o -DFIT -o extract
cat build/p5/train.tsv build/p5/check.tsv > cases.tsv
./extract < cases.tsv > hidden.f32
python3 "$base/timing107/spectrum.py" "$base/build/107/spectrum.json"
cp "$base/timing107/relative.cpp" specialist/
python3 "$base/timing107/relative.py" "$base"
g++ -std=c++20 -O3 -msse4.1 -ffp-contract=off -fopenmp specialist/relative.cpp model.o -o compare
./compare < cases.tsv > comparison
python3 - "$base/build/107/relative.json" <<'PY'
from pathlib import Path
import json,sys
rows=[list(map(int,r.split())) for r in Path('comparison').read_text().splitlines()]
assert len(rows)==173
out={}
for key,group in [('fitting',rows[:85]),('variations',rows[85:98]),('archived',rows[98:])]:
    out[key]=dict(examples=len(group),changed=sum(bool(v) for v,g in group),changedMargins=sum(g for v,g in group))
print(out)
Path(sys.argv[1]).write_text(json.dumps(out,separators=(',',':'))+'\n')
PY
for f in relative spectrum;do cmp "$base/build/107/$f.json" "$base/timing107/$f.json";done
