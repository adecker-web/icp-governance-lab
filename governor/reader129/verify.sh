#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
lean reader129/Rules.lean
node ../benchmarks/v10/replay.mjs
python3 reader129/audit.py
bash reader129/build.sh
for f in reader129.did lock.json results.json manifest.json;do cmp "reader129/$f" "build/129/$f";done
bash tests/reader129-wasi.sh
node tests/reader129-local.mjs
node tests/reader129.mjs
node tests/reader129-challenge.mjs
node tests/reader129-ui.mjs
node tests/impact128-ui.mjs
node build-ui.mjs
if [[ "$#" == 1 && "$1" == --live ]];then
 python3 reader129/repository.py --fresh --verify
 python3 reader129/archive.py --verify
 node reader129/nns.mjs --verify
 node reader129/peer.mjs
fi
if (( $# ));then node reader129/live.mjs;fi
