#!/usr/bin/env bash
# Run in governor/ using the Phase 77 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/85
if [[ "${1:-}" == "--inputs" ]]; then
 mkdir -p build/78 build/83 build/84
 node replan83/encode.mjs
 cmp build/83/features.json replan83/features.json
 if [[ ! -e build/78/writes.json ]]; then node interactions78/collect.mjs; fi
 if [[ ! -e build/78/seeds.json ]]; then
  cp interactions78/requests.json build/78/
  node interactions78/collect.mjs seeds
 fi
 node causal84/refetch.mjs
 cmp build/84/registry.json causal84/registry.json
 node causal84/records.mjs lock
 cmp build/84/lock.json causal84/lock.json
 node world85/records.mjs
 for n in archive model;do cmp "world85/$n.json" "build/85/$n.json";done
fi
node tests/world85.mjs
lean world85/Rules.lean
bash world85/build.sh
bash tests/world85-wasi.sh
if [[ "${1:-}" == "--controls" ]];then node world85/bench.mjs smoke;exit 0;fi
node world85/bench.mjs lock "$(node -p "require('./world85/report.json').code")"
cmp world85/lock.json build/85/lock.json
node world85/bench.mjs grade "$(node -p "require('./world85/report.json').revision")"
cmp world85/report.json build/85/report.json
node world85/diagnostics.mjs
cmp world85/diagnostics.json build/85/diagnostics.json
node world85/receipt.mjs saved
node world85/validate.mjs --offline
if [[ "${1:-}" == "--offline" ]];then exit 0;fi
node world85/receipt.mjs live
node world85/validate.mjs
