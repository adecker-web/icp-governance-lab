#!/usr/bin/env bash
# Run from governor/. Optional network checks are read-only.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean trace123/Rules.lean
node ../benchmarks/v4/replay.mjs
bash trace123/build.sh
for f in trace123.did lock.json results.json manifest.json;do cmp "trace123/$f" "build/123/$f";done
bash tests/trace123-wasi.sh
node tests/trace123-local.mjs
python3 trace123/audit.py
node tests/trace123.mjs
node tests/trace123-ui.mjs
node tests/blind122-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 python3 trace123/archive.py --refresh --verify
 python3 trace123/history.py --verify
 python3 trace123/artifacts.py --refresh --verify
 node trace123/compare.mjs --verify
 node trace123/collect.mjs --verify
 node trace123/peer.mjs
fi
if (( $# ));then node trace123/live.mjs;fi
