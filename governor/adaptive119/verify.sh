#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/119
lean adaptive119/Rules.lean
bash adaptive119/build.sh
node adaptive119/export.mjs
for f in adaptive119.did lock.json results.json forecasts.csv manifest.json;do cmp "adaptive119/$f" "build/119/$f";done
bash tests/adaptive119-wasi.sh
node tests/adaptive119-local.mjs
python3 adaptive119/audit.py
node tests/adaptive119.mjs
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
if (( $# ));then node adaptive119/live.mjs;fi
