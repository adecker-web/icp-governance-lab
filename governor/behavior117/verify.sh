#!/usr/bin/env bash
# From governor/. All optional network operations are reads.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
if (( $# > 1 )) || [[ -n "${1:-}" && "$1" != --live && "$1" != --lab ]];then exit 2;fi
mkdir -p build/117
lean behavior117/Rules.lean
bash behavior117/build.sh
for f in behavior117.did lock.json results.json manifest.json;do cmp "behavior117/$f" "build/117/$f";done
bash tests/behavior117-wasi.sh
python3 behavior117/audit.py
node tests/behavior117.mjs
node tests/behavior117-ui.mjs
node tests/effects116-ui.mjs
node tests/evidence115-ui.mjs
node tests/policy114-ui.mjs
node tests/policy113-ui.mjs
node build-ui.mjs
if [[ "${1:-}" == --live ]];then
 node behavior117/panel.mjs --verify
 python3 behavior117/history.py --verify
 node behavior117/holders.mjs
fi
if (( $# ));then node behavior117/live.mjs;fi
