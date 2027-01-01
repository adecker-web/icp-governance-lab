#!/usr/bin/env bash
set -euo pipefail
# Run in governor/ using the same pinned toolchain as Phase 76.
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/77
compare(){ for n in "$@"; do cmp "transitions77/$n.json" "build/77/$n.json"; done; }
node tests/transitions77.mjs
lean transitions77/Gate.lean
bash transitions77/build.sh
bash tests/transitions77-wasi.sh
if [[ "${1:-}" == "--offline" ]]; then exit 0; fi
python3 transitions77/sources.py
if [[ "${1:-}" != "--cached" ]]; then
 python3 transitions77/archive.py
 node transitions77/requests.mjs
 node transitions77/registry.mjs
 node transitions77/seeds.mjs
 node transitions77/encode.mjs
fi
compare routing requests encoded
# When NNS history expires, fail on discrepancies but allow fewer direct matches.
node --input-type=module <<'JS'
import {load,save} from './transitions77/io.mjs';
import assert from 'node:assert/strict';
import direct from './transitions77/direct.json' with {type:'json'};
const incoming=load('direct'),prior=new Map(direct.records.map(r=>[r[0],r]));
assert.ok(incoming.comparison.every(([,x,y])=>x===y));
for(const r of incoming.records)if(r[1]!=='unavailable')assert.deepEqual(r,prior.get(r[0]));
console.log('Remaining direct matches',incoming.records.filter(r=>r[1]==='matched').length);
save('direct',direct);
JS
node transitions77/prepare.mjs
compare prestate training model
node transitions77/receipt.mjs
node transitions77/audit.mjs
compare safety
node transitions77/predict.mjs
compare predictions
node transitions77/grade.mjs
node transitions77/diagnose.mjs
compare after results diagnosis
node transitions77/recheck.mjs
compare recheck
node transitions77/views.mjs
compare cases
