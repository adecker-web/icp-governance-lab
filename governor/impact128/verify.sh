#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean impact128/Rules.lean
node ../benchmarks/v9/replay.mjs
python3 impact128/audit.py
bash impact128/build.sh
for f in impact128.did lock.json results.json manifest.json;do cmp "impact128/$f" "build/128/$f";done
bash tests/impact128-wasi.sh
node tests/impact128-local.mjs
node tests/impact128.mjs
node tests/impact128-ui.mjs
node tests/risk127-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 python3 impact128/upstream.py --fresh --verify
 python3 impact128/archive.py --verify
 python3 impact128/roster.py
 node impact128/releases.mjs --verify
 node impact128/sns.mjs --verify
 mkdir -p build/116
 node effects116/chain.mjs
 node effects116/daily.mjs
 node impact128/payments.mjs --verify
 node impact128/peer.mjs
fi
if (( $# ));then node impact128/live.mjs;fi
