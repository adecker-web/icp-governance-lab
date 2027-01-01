#!/usr/bin/env bash
# From governor/, with Node 24, Lean 4.19.0, Motoko 2.3.1 and the project dependencies.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/74/semantics73
bash equivalence74/build.sh
bash tests/equivalence74-wasi.sh
node tests/equivalence74-language.mjs
node tests/equivalence74.mjs
node equivalence74/receipt.mjs audit
node equivalence74/replay.mjs live
for f in decisions results; do cmp "build/74/$f.json" "equivalence74/$f.json"; done
node equivalence74/proof.mjs
cmp build/74/Checked.lean equivalence74/Checked.lean
lean -o build/74/semantics73/Checked.olean semantics73/Checked.lean
LEAN_PATH=build/74 lean build/74/Checked.lean
python3 equivalence74/fetch.py train
node equivalence74/features.mjs
cmp build/74/training.json equivalence74/training.json
python3 equivalence74/fetch.py test
node equivalence74/predict.mjs
cmp build/74/predictions.json equivalence74/predictions.json
node equivalence74/grade.mjs
for f in targets language; do cmp "build/74/$f.json" "equivalence74/$f.json"; done
make dashboard
make ui
node tests/semantics73-ui.mjs
node tests/equivalence74-ui.mjs
