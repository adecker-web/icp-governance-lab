#!/usr/bin/env bash
# From governor/ with the Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/100
bash adaptive99/verify.sh "$@"
node bounded100/data.mjs
cmp build/100/input.json bounded100/input.json
lean bounded100/Rules.lean
bash bounded100/build.sh
bash tests/bounded100-wasi.sh
node bounded100/lock.mjs
cmp build/100/lock.json bounded100/lock.json
node bounded100/grade.mjs
python3 bounded100/score.py
node tests/bounded100.mjs
node bounded100/diagnostic.mjs
cmp build/100/diagnostic.json bounded100/diagnostic.json
node tests/bounded100-diagnostic.mjs
lean bounded100/Agreement.lean
python3 bounded100/posttrain.py
python3 bounded100/sensitivity.py
python3 bounded100/steps.py
for f in posttrain sensitivity steps; do cmp "bounded100/$f.json" "build/100/$f.json"; done
node tests/bounded100-posttrain.mjs
node bounded100/receipt.mjs saved
node bounded100/validate.mjs --offline
for f in validation report independent model;do cmp "bounded100/$f.json" "build/100/$f.json";done
node bounded100/forward.mjs smoke
python3 tests/bounded100-publish.py
node tests/bounded100-settle.mjs
node tests/bounded100-ui.mjs
if [[ "${1:-}" != "--offline" ]];then
 node bounded100/receipt.mjs live
 node bounded100/validate.mjs
 cmp build/100/validation.json bounded100/validation.json
fi
echo "Phase 100 checks passed."
