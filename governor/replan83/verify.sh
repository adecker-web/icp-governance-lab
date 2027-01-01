#!/usr/bin/env bash
# Start in governor/ with the Phase 77 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
mkdir -p build/83
if [[ "${1:-}" == "--inputs" ]]; then
 node replan83/encode.mjs
 node replan83/train.mjs
 for n in features training;do cmp "replan83/$n.json" "build/83/$n.json";done
fi
node replan83/fit.mjs
cmp replan83/model.json build/83/model.json
node tests/replan83.mjs
node replan83/grade.mjs smoke
lean replan83/Rules.lean
bash replan83/build.sh
bash tests/replan83-wasi.sh
if [[ "${1:-}" == "--controls" ]];then exit 0;fi
node replan83/grade.mjs
cmp replan83/report.json build/83/report.json
node replan83/receipt.mjs saved
node replan83/validate.mjs --offline
if [[ "${1:-}" == "--offline" ]];then exit 0;fi
node replan83/receipt.mjs live
node replan83/validate.mjs
