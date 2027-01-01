#!/usr/bin/env bash
# Run from governor/ using the Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{90,92,93,94,95,96}
case "${1:-}" in
 --full) bash calibrate95/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
source_options=()
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node context94/data.mjs
  cmp context94/input.json build/94/input.json
  cmp context94/evidence.json build/94/evidence.json
  python3 context94/score.py
  cmp context94/independent.json build/94/independent.json
  node calibrate95/data.mjs
  cmp calibrate95/input.json build/95/input.json
  cmp calibrate95/folds.json build/95/folds.json
  python3 calibrate95/score.py
  cmp calibrate95/independent.json build/95/independent.json
  source_options=(--inputs)
fi
node revise96/data.mjs
cmp revise96/input.json build/96/input.json
cmp revise96/audit.json build/96/audit.json
lean revise96/Rules.lean
bash revise96/build.sh
bash tests/revise96-wasi.sh
node revise96/lock.mjs
cmp revise96/lock.json build/96/lock.json
node revise96/grade.mjs
node revise96/diagnose.mjs
python3 revise96/score.py "${source_options[@]}"
node tests/revise96.mjs
node revise96/labels.mjs
node revise96/receipt.mjs saved
node revise96/validate.mjs --offline
for f in validation report diagnostics independent model; do cmp "revise96/$f.json" "build/96/$f.json"; done
node revise96/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
python3 tests/intent92-fetch.py
for phase in intent92 adoption93 context94 calibrate95 revise96; do
  node "tests/$phase-settle.mjs"
  python3 "tests/$phase-publish.py"
  node "tests/$phase-ui.mjs"
done
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node revise96/receipt.mjs live
  node revise96/validate.mjs
  cmp build/96/validation.json revise96/validation.json
fi
echo "Phase 96 checks passed."
