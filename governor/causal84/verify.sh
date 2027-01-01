#!/usr/bin/env bash
# Run from governor/ with the Phase 77 toolchain. --inputs also reads the registry.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/84
if [[ "${1:-}" == "--inputs" ]]; then
 mkdir -p build/78 build/83
 node replan83/encode.mjs
 cmp build/83/features.json replan83/features.json
 if [[ ! -e build/78/writes.json ]]; then node interactions78/collect.mjs; fi
 if [[ ! -e build/78/seeds.json ]]; then
  cp interactions78/requests.json build/78/
  node interactions78/collect.mjs seeds
 fi
 node causal84/refetch.mjs
 node causal84/records.mjs lock
 node causal84/records.mjs outcomes
 node causal84/followup.mjs
 for n in registry training lock history mature followup;do cmp "causal84/$n.json" "build/84/$n.json";done
fi
node tests/causal84.mjs
node tests/causal84-ledger.mjs
node causal84/grade.mjs
cmp causal84/report.json build/84/report.json
lean causal84/Rules.lean
bash causal84/build.sh
bash tests/causal84-wasi.sh
if [[ "${1:-}" == "--controls" ]];then exit 0;fi
node causal84/receipt.mjs saved
node causal84/validate.mjs --offline
if [[ "${1:-}" == "--offline" ]];then exit 0;fi
node causal84/receipt.mjs live
node causal84/validate.mjs
