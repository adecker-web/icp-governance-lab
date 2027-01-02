#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean watch125/Rules.lean
node ../benchmarks/v6/replay.mjs
bash watch125/build.sh
for f in watch125.did lock.json results.json manifest.json;do cmp "watch125/$f" "build/125/$f";done
bash tests/watch125-wasi.sh
node tests/watch125-local.mjs
python3 -I -B ../benchmarks/v6/post.py
python3 -I -B ../benchmarks/v6/build.py
node watch125/chart.mjs
node tests/watch125.mjs
node tests/watch125-ui.mjs
node tests/rebuild124-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 node watch125/archive.mjs --verify
 node watch125/fetch-changes.mjs --verify
 node watch125/observe.mjs
 node watch125/peer.mjs
fi
if (( $# ));then node watch125/live.mjs;fi
