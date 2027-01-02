#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean scale126/Rules.lean
node ../benchmarks/v7/replay.mjs
bash scale126/build.sh
for f in scale126.did lock.json results.json manifest.json;do cmp "scale126/$f" "build/126/$f";done
bash tests/scale126-wasi.sh
node tests/scale126-local.mjs
node tests/scale126.mjs
node tests/scale126-ui.mjs
node tests/watch125-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 node scale126/collect.mjs --verify
 node scale126/peer.mjs
fi
if (( $# ));then node scale126/live.mjs;fi
