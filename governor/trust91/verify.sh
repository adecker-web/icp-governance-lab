#!/usr/bin/env bash
# Run in governor/ with the Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90 build/91
case "${1:-}" in
 --full) bash experts90/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node experts90/data.mjs
  cmp experts90/input.json build/90/input.json
  python3 experts90/score.py
  cmp experts90/independent.json build/90/independent.json
fi
node trust91/data.mjs
cmp trust91/input.json build/91/input.json
lean trust91/Rules.lean
bash trust91/build.sh
bash tests/trust91-wasi.sh
node trust91/lock.mjs
cmp trust91/lock.json build/91/lock.json
python3 trust91/score.py
node trust91/grade.mjs
node trust91/diagnose.mjs
cmp trust91/diagnostics.json build/91/diagnostics.json
node tests/trust91.mjs
node trust91/receipt.mjs saved
node trust91/validate.mjs --offline
for f in validation report independent model; do cmp "trust91/$f.json" "build/91/$f.json"; done
node trust91/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
node tests/experts90-settle.mjs
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
node tests/trust91-ui.mjs
node tests/experts90-ui.mjs
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node trust91/receipt.mjs live
  node trust91/validate.mjs
  cmp build/91/validation.json trust91/validation.json
fi
echo "Phase 91 checks passed."
