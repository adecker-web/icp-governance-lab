#!/usr/bin/env bash
# From governor/. Only --live requests public IC data.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live ]];then exit 2;fi
mkdir -p build/115
node evidence115/report.mjs
cmp evidence115/results.json build/115/results.json
node tests/evidence115.mjs
lean evidence115/Rules.lean
bash evidence115/build.sh
bash tests/evidence115-wasi.sh
python3 evidence115/audit.py
node tests/evidence115-ui.mjs
node tests/policy114-ui.mjs
node tests/policy113-ui.mjs
node build-ui.mjs
if [[ "${1:-}" == --live ]];then
 node evidence115/research.mjs --verify
 node --input-type=module <<'JS'
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const load=f=>JSON.parse(readFileSync(f));
assert.deepEqual(load('build/115/findings.json'),load('evidence115/results.json').findings);
JS
 node evidence115/live.mjs
fi
