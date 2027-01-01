#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
mkdir -p build/79
node forward79/seed.mjs
cmp forward79/model.json build/79/model.json
node tests/forward79.mjs
lean forward79/Timing.lean
bash forward79/build.sh
bash tests/forward79-wasi.sh
node tests/forward79-host.mjs
node forward79/receipt.mjs saved
if [[ "${1:-}" != "--offline" ]]; then
 node forward79/receipt.mjs live
 node forward79/audit.mjs
fi
