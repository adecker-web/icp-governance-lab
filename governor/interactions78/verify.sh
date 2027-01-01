#!/usr/bin/env bash
# Run in governor/ using the Phase 77 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/78
compare(){ for n in "$@"; do cmp "interactions78/$n.json" "build/78/$n.json"; done; }
node tests/interactions78.mjs
node interactions78/check.mjs
compare controlled
lean interactions78/Order.lean
bash interactions78/build.sh
bash tests/interactions78-wasi.sh
if [[ "${1:-}" == "--offline" ]]; then exit 0; fi
python3 transitions77/sources.py
if [[ "${1:-}" != "--cached" ]]; then
 python3 interactions78/archive.py
 node interactions78/direct.mjs
 node interactions78/collect.mjs
 node interactions78/collect.mjs seeds
 node interactions78/encode.mjs
fi
compare routing requests context encoded
node --input-type=module <<'JS'
import {load,save} from './interactions78/io.mjs';
import assert from 'node:assert/strict';
import direct from './interactions78/direct.json' with {type:'json'};
const incoming=load('direct'),prior=new Map(direct.records.map(r=>[r[0],r]));
assert.ok(incoming.comparison.every(([,x,y])=>x===y));
for(const r of incoming.records)if(r[1]!=='unavailable')assert.deepEqual(r,prior.get(r[0]));
console.log('Remaining direct matches',incoming.records.filter(r=>r[1]==='matched').length);
save('direct',direct);
JS
node interactions78/prepare.mjs
compare prestate training model
node interactions78/receipt.mjs
node interactions78/audit.mjs
compare safety
node interactions78/predict.mjs
compare predictions
node interactions78/grade.mjs
compare events observations results
node interactions78/diagnose.mjs
compare diagnosis
node interactions78/recheck.mjs
compare recheck
node interactions78/development.mjs
compare development
