#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/121
lean reason121/Rules.lean
node reason121/sources.mjs
node ../benchmarks/v2/replay.mjs
node ../benchmarks/v2/check.mjs ../benchmarks/v2/example.json
bash reason121/build.sh
for f in reason121.did lock.json results.json manifest.json;do cmp "reason121/$f" "build/121/$f";done
bash tests/reason121-wasi.sh
node tests/reason121-local.mjs
python3 reason121/audit.py
node tests/reason121.mjs
node tests/reason121-nns.mjs
node tests/reason121-ui.mjs
node tests/ensemble120-ui.mjs
node tests/adaptive119-ui.mjs
node tests/prediction118-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 node reason121/sources.mjs --refresh
 node reason121/nns.mjs
 node ensemble120/control.mjs
fi
if (( $# ));then node reason121/live.mjs;fi
