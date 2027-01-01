#!/usr/bin/env bash
# Run from governor/ using the Phase 77 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
mkdir -p build/81
compare(){ for name in "$@"; do cmp "adaptive81/$name.json" "build/81/$name.json"; done; }
node tests/adaptive81.mjs
lean adaptive81/Rules.lean
bash adaptive81/build.sh
bash tests/adaptive81-wasi.sh
node adaptive81/predict.mjs
node adaptive81/compare.mjs
compare predictions comparison
node adaptive81/receipt.mjs saved
node adaptive81/validate.mjs --offline
if [[ "${1:-}" == "--offline" ]]; then exit 0; fi
if [[ "${1:-}" != "--cached" ]]; then
 mkdir -p build/77 build/78
 python3 transitions77/archive.py
 node transitions77/requests.mjs
 cmp transitions77/requests.json build/77/requests.json
 node transitions77/registry.mjs
 node transitions77/seeds.mjs
 cp interactions78/requests.json build/78/requests.json
 node interactions78/collect.mjs
 node interactions78/collect.mjs seeds
fi
node adaptive81/status.mjs
node adaptive81/train.mjs
node adaptive81/grade.mjs
compare status training model cases events report
node adaptive81/recheck.mjs
compare recheck
node adaptive81/receipt.mjs live
node adaptive81/validate.mjs
