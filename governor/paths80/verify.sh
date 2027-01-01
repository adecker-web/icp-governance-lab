#!/usr/bin/env bash
# Run from governor/ after installing the Phase 77 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
mkdir -p build/80
compare(){ for f in "$@"; do cmp "paths80/$f.json" "build/80/$f.json"; done; }
node tests/paths80.mjs
lean paths80/Contrasts.lean
bash paths80/build.sh
bash tests/paths80-wasi.sh
node paths80/predict.mjs
node paths80/sensitivity.mjs
compare predictions sensitivity
node paths80/receipt.mjs saved
node paths80/validate.mjs --offline
node tests/paths80-bridge.mjs --offline
if [[ "${1:-}" == "--offline" ]]; then exit 0; fi
if [[ "${1:-}" != "--cached" ]]; then
 mkdir -p build/77 build/78
 cp transitions77/requests.json build/77/requests.json
 cp interactions78/requests.json build/78/requests.json
 node transitions77/registry.mjs
 node transitions77/seeds.mjs
 node interactions78/collect.mjs
 node interactions78/collect.mjs seeds
fi
node paths80/train.mjs
compare training model
node paths80/grade.mjs
compare cases events report
node paths80/receipt.mjs live
node paths80/validate.mjs
node tests/paths80-bridge.mjs
node paths80/recheck.mjs
compare recheck
