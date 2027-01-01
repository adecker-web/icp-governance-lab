#!/usr/bin/env bash
# From governor/ with the same toolchain as Phase 88.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/88 build/89
if [[ "${1:-}" == "--full" ]]; then
  bash forecast87/verify.sh --inputs
  node gen51/receipt.mjs
  python3 stall89/native.py restore
  python3 stall89/native.py archive
  node stall89/data.mjs
  cmp build/89/scores.json stall89/scores.json
  cmp build/89/input.json stall89/input.json
  node stall89/forward.mjs smoke
fi
node tests/stall89.mjs
node tests/stall89-settle.mjs
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
lean stall89/Rules.lean
bash stall89/build.sh
bash tests/stall89-wasi.sh
node stall89/lock.mjs
cmp build/89/lock.json stall89/lock.json
if [[ "${1:-}" == "--full" ]]; then
  python3 stall89/score.py
  cmp build/89/independent.json stall89/independent.json
  node stall89/grade.mjs
else
  node stall89/grade.mjs --offline
fi
node stall89/receipt.mjs saved
node stall89/validate.mjs --offline
for f in validation report model; do cmp "stall89/$f.json" "build/89/$f.json"; done
node tests/stall89-ui.mjs
node tests/select88.mjs
node tests/select88-forward.mjs
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]];then
  node stall89/receipt.mjs live
  node stall89/validate.mjs
  cmp build/89/validation.json stall89/validation.json
fi
