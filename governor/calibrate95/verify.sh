#!/usr/bin/env bash
# Run in governor/ with the toolchain documented in Phase 88.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90 build/92 build/93 build/94 build/95
case "${1:-}" in
 --full) bash context94/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
node calibrate95/data.mjs
cmp calibrate95/input.json build/95/input.json
cmp calibrate95/folds.json build/95/folds.json
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node context94/data.mjs
  cmp context94/input.json build/94/input.json
  cmp context94/evidence.json build/94/evidence.json
  python3 context94/score.py
  cmp context94/independent.json build/94/independent.json
fi
lean calibrate95/Rules.lean
bash calibrate95/build.sh
bash tests/calibrate95-wasi.sh
node calibrate95/lock.mjs
cmp calibrate95/lock.json build/95/lock.json
node calibrate95/grade.mjs
node calibrate95/diagnose.mjs
python3 calibrate95/score.py
python3 calibrate95/thresholds.py
node tests/calibrate95.mjs
node calibrate95/receipt.mjs saved
node calibrate95/validate.mjs --offline
for f in validation report diagnostics thresholds independent model; do cmp "calibrate95/$f.json" "build/95/$f.json"; done
node calibrate95/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
node tests/intent92-settle.mjs
python3 tests/intent92-fetch.py
python3 tests/intent92-publish.py
node tests/intent92-ui.mjs
node tests/adoption93-settle.mjs
python3 tests/adoption93-publish.py
node tests/adoption93-ui.mjs
node tests/context94-settle.mjs
python3 tests/context94-publish.py
node tests/context94-ui.mjs
node tests/calibrate95-settle.mjs
python3 tests/calibrate95-publish.py
node tests/calibrate95-ui.mjs
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node calibrate95/receipt.mjs live
  node calibrate95/validate.mjs
  cmp build/95/validation.json calibrate95/validation.json
fi
echo "Phase 95 checks passed."
