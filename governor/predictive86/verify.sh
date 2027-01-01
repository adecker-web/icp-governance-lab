#!/usr/bin/env bash
# Run from governor/ with the same toolchain as the Phase 85 build.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/86
if [[ "${1:-}" == "--inputs" ]]; then
 mkdir -p build/78 build/84
 if [[ ! -e build/78/writes.json ]]; then node interactions78/collect.mjs; fi
 if [[ ! -e build/78/seeds.json ]]; then
  cp interactions78/requests.json build/78/
  node interactions78/collect.mjs seeds
 fi
 node causal84/refetch.mjs
 cmp build/84/registry.json causal84/registry.json
 node predictive86/titles.mjs
 node predictive86/panel.mjs
 for n in titles inputs training; do cmp "build/86/$n.json" "predictive86/$n.json"; done
fi
node tests/predictive86.mjs
node tests/predictive86-week.mjs
lean predictive86/Rules.lean
node predictive86/train.mjs
bash predictive86/build.sh
bash tests/predictive86-wasi.sh
node predictive86/lock.mjs
if [[ "${1:-}" == "--inputs" ]]; then node predictive86/grade.mjs; else node predictive86/grade.mjs --offline; fi
for n in model lock report outcomes; do cmp "build/86/$n.json" "predictive86/$n.json"; done
node predictive86/weeks.mjs
cmp build/86/weeks.json predictive86/weeks.json
node predictive86/receipt.mjs saved
node predictive86/validate.mjs --offline
cmp build/86/validation.json predictive86/validation.json
if [[ "${1:-}" != "--offline" ]]; then
 node predictive86/receipt.mjs live
 node predictive86/validate.mjs
 cmp build/86/validation.json predictive86/validation.json
fi
