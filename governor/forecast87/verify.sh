#!/usr/bin/env bash
# Run in governor/ with the Phase 86 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/87
if [[ "${1:-}" == "--inputs" ]];then
 mkdir -p build/78 build/84
 if [[ ! -e build/78/writes.json ]]; then node interactions78/collect.mjs; fi
 if [[ ! -e build/78/seeds.json ]]; then
  cp interactions78/requests.json build/78/
  node interactions78/collect.mjs seeds
 fi
 node causal84/refetch.mjs
 cmp build/84/registry.json causal84/registry.json
 python3 forecast87/archive.py
 node forecast87/direct.mjs
 node forecast87/notes.mjs
 node forecast87/panel.mjs
 for n in notes input training; do cmp "build/87/$n.json" "forecast87/$n.json"; done
fi
node tests/forecast87.mjs
node tests/predictive86-week.mjs
node tests/forecast87-week.mjs
lean forecast87/Rules.lean
node forecast87/train.mjs
bash forecast87/build.sh
bash tests/forecast87-wasi.sh
node forecast87/lock.mjs
if [[ "${1:-}" == "--inputs" ]];then node forecast87/grade.mjs;else node forecast87/grade.mjs --offline;fi
for n in model lock outcomes report; do cmp "build/87/$n.json" "forecast87/$n.json"; done
node forecast87/diagnose.mjs
cmp build/87/diagnostics.json forecast87/diagnostics.json
node forecast87/receipt.mjs saved
node forecast87/validate.mjs --offline
cmp build/87/validation.json forecast87/validation.json
if [[ "${1:-}" != "--offline" ]];then
 node forecast87/receipt.mjs live
 node forecast87/validate.mjs
 cmp build/87/validation.json forecast87/validation.json
fi
