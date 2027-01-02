#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/118
lean prediction118/Rules.lean
bash prediction118/build.sh
node prediction118/export.mjs
for f in prediction118.did lock.json results.json forecasts.csv manifest.json;do cmp "prediction118/$f" "build/118/$f";done
bash tests/prediction118-wasi.sh
python3 prediction118/audit.py
node tests/prediction118.mjs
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
if (( $# ));then node prediction118/live.mjs --sources;fi
