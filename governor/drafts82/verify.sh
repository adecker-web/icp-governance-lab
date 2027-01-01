#!/usr/bin/env bash
# Run from governor/ with the Phase 77 compiler, Node and Lean toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
node tests/drafts82.mjs
lean drafts82/Bounds.lean
bash drafts82/build.sh
bash tests/drafts82-wasi.sh
if [[ "${1:-}" == "--controls" ]]; then exit 0; fi
node drafts82/grade.mjs
cmp drafts82/report.json build/82/report.json
node drafts82/receipt.mjs saved
node drafts82/validate.mjs --offline
if [[ "${1:-}" == "--offline" ]]; then exit 0; fi
node drafts82/validate.mjs
