#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/116
lean effects116/Rules.lean
bash effects116/build.sh
for f in effects116.did results.json decisions.json manifest.json;do cmp "effects116/$f" "build/116/$f";done
bash tests/effects116-wasi.sh
python3 effects116/audit.py
node tests/effects116.mjs
node tests/effects116-ui.mjs
node tests/evidence115-ui.mjs
node tests/policy114-ui.mjs
node tests/policy113-ui.mjs
node build-ui.mjs
if [[ "${1:-}" == --live ]];then
 node effects116/collect.mjs --verify
fi
if (( $# ));then node effects116/live.mjs;fi
