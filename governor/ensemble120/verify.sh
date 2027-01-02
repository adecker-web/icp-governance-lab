#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/120
lean ensemble120/Rules.lean
bash ensemble120/build.sh
node ensemble120/export.mjs
for f in ensemble120.did lock.json results.json forecasts.csv manifest.json;do cmp "ensemble120/$f" "build/120/$f";done
bash tests/ensemble120-wasi.sh
node tests/ensemble120-local.mjs
python3 ensemble120/audit.py
node tests/ensemble120.mjs
node tests/ensemble120-ui.mjs
node tests/adaptive119-ui.mjs
node tests/prediction118-ui.mjs
node tests/behavior117-ui.mjs
node tests/effects116-ui.mjs
node tests/evidence115-ui.mjs
node tests/policy114-ui.mjs
node tests/policy113-ui.mjs
node build-ui.mjs
if [[ "${1:-}" == --live ]];then
 node prediction118/providers.mjs --verify
 python3 behavior117/history.py --verify
fi
if (( $# ));then node ensemble120/live.mjs;fi
