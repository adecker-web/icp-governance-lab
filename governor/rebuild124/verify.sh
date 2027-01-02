#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean rebuild124/Rules.lean
node ../benchmarks/v5/replay.mjs
bash rebuild124/build.sh
for f in rebuild124.did lock.json results.json manifest.json;do cmp "rebuild124/$f" "build/124/$f";done
bash tests/rebuild124-wasi.sh
node tests/rebuild124-local.mjs
python3 rebuild124/audit.py
node tests/rebuild124.mjs
node tests/rebuild124-ui.mjs
node tests/trace123-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 node rebuild124/collect.mjs --verify
 node rebuild124/distributions.mjs --verify
 node rebuild124/scan.mjs
 node rebuild124/peer.mjs
fi
if (( $# ));then node rebuild124/live.mjs;fi
