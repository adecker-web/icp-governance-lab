#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean blind122/Rules.lean
node blind122/development.mjs
node blind122/first.mjs
node ../benchmarks/v3/replay.mjs
bash blind122/build.sh
for f in blind122.did lock.json results.json audit.json manifest.json;do cmp "blind122/$f" "build/122/$f";done
bash tests/blind122-wasi.sh
node tests/blind122-local.mjs
python3 blind122/audit.py
node tests/blind122.mjs
node tests/blind122-ui.mjs
node tests/reason121-ui.mjs
node tests/ensemble120-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 node blind122/peer.mjs
 python3 blind122/outcomes.py
 for w in train development exam;do python3 blind122/archive.py "$w" --verify;done
 python3 blind122/next.py repeat --verify
fi
if (( $# ));then node blind122/live.mjs;fi
