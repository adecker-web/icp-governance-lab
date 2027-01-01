#!/usr/bin/env bash
# Run from governor/ after the Phase 75 toolchain setup.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/76
if [[ "${1:-}" != "--cached" ]]; then
  bash retrieval75/verify.sh
  python3 grounded76/fetch.py
  node grounded76/encode.mjs
fi
python3 grounded76/sources.py
cmp build/76/index.json grounded76/index.json
node grounded76/development.mjs
node grounded76/train.mjs
for f in training models feedback; do cmp "build/76/$f.json" "grounded76/$f.json"; done
lean grounded76/Gate.lean
bash grounded76/build.sh
bash tests/grounded76-wasi.sh
bash tests/gate76-wasi.sh
node grounded76/receipt.mjs
node grounded76/audit.mjs
cmp build/76/safety.json grounded76/safety.json
node grounded76/predict.mjs
cmp build/76/predictions.json grounded76/predictions.json
node grounded76/grade.mjs
node grounded76/diagnose.mjs
for f in primary-titles targets results diagnosis; do cmp "build/76/$f.json" "grounded76/$f.json"; done
node tests/grounded76.mjs
make dashboard
make ui
node tests/equivalence74-ui.mjs
node tests/retrieval75-ui.mjs
node tests/grounded76-ui.mjs
