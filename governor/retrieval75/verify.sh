#!/usr/bin/env bash
# From governor/ with Node 24, Lean 4.19.0 and Phase 74's toolchain and decoder dependencies.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/75
python3 retrieval75/catalog.py
cmp build/75/catalog.json retrieval75/catalog.json
lean retrieval75/Gate.lean
bash retrieval75/build.sh
bash tests/retrieval75-wasi.sh
bash tests/gate75-wasi.sh
node retrieval75/receipt.mjs
node retrieval75/audit.mjs
cmp build/75/safety.json retrieval75/safety.json
node tests/retrieval75.mjs --results
python3 equivalence74/fetch.py train
python3 equivalence74/fetch.py test
node retrieval75/features.mjs development
node retrieval75/train.mjs
for f in training models; do cmp "build/75/$f.json" "retrieval75/$f.json"; done
python3 retrieval75/fetch.py
node retrieval75/features.mjs holdout
node retrieval75/predict.mjs
cmp build/75/predictions.json retrieval75/predictions.json
node retrieval75/grade.mjs
for f in targets results; do cmp "build/75/$f.json" "retrieval75/$f.json"; done
node retrieval75/diagnose.mjs
for f in diagnosis public-titles; do cmp "build/75/$f.json" "retrieval75/$f.json"; done
make dashboard
make ui
node tests/equivalence74-ui.mjs
node tests/retrieval75-ui.mjs
