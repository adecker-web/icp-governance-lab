#!/usr/bin/env bash
# Run in governor/ with the toolchain documented in Phase 88.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90 build/92
case "${1:-}" in
 --full) bash trust91/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node intent92/data.mjs
  cmp intent92/input.json build/92/input.json
  python3 intent92/score.py
  cmp intent92/independent.json build/92/independent.json
fi
lean intent92/Rules.lean
bash intent92/build.sh
bash tests/intent92-wasi.sh
node intent92/lock.mjs
cmp intent92/lock.json build/92/lock.json
node intent92/grade.mjs
node intent92/diagnose.mjs
node tests/intent92.mjs
node intent92/receipt.mjs saved
node intent92/validate.mjs --offline
for f in validation report diagnostics model; do cmp "intent92/$f.json" "build/92/$f.json"; done
node intent92/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
node tests/intent92-settle.mjs
python3 tests/intent92-fetch.py
python3 tests/intent92-publish.py
node tests/intent92-ui.mjs
node tests/trust91-ui.mjs
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node intent92/receipt.mjs live
  node intent92/validate.mjs
  cmp build/92/validation.json intent92/validation.json
fi
echo "Phase 92 checks passed."
