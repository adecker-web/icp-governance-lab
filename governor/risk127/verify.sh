#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean risk127/Rules.lean
node ../benchmarks/v8/replay.mjs
bash risk127/build.sh
for f in risk127.did lock.json results.json manifest.json;do cmp "risk127/$f" "build/127/$f";done
bash tests/risk127-wasi.sh
node tests/risk127-local.mjs
node tests/risk127.mjs
node tests/risk127-attest.mjs
node tests/risk127-claims.mjs
node tests/risk127-ui.mjs
node tests/scale126-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 python3 risk127/collect.py --metadata --verify
 python3 risk127/context.py --verify
 python3 risk127/interfaces.py --verify
 node risk127/exports.mjs --verify
 node risk127/nns.mjs --verify
 node risk127/peer.mjs
fi
if (( $# ));then node risk127/live.mjs;fi
