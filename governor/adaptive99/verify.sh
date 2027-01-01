#!/usr/bin/env bash
# Run from governor/ using the Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{90,92,93,94,95,96,97,98,99}
case "${1:-}" in
 --full) bash survival98/verify.sh --full ;;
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
  node revise96/data.mjs
  cmp revise96/input.json build/96/input.json
  cmp revise96/audit.json build/96/audit.json
  python3 revise96/score.py --inputs
  cmp revise96/independent.json build/96/independent.json
  node compete97/data.mjs
  cmp compete97/input.json build/97/input.json
  cmp compete97/audit.json build/97/audit.json
  python3 compete97/score.py --inputs
  cmp compete97/independent.json build/97/independent.json
  node survival98/data.mjs
  cmp survival98/input.json build/98/input.json
  cmp survival98/training.json build/98/training.json
  source_options=(--inputs)
fi
node survival98/lock.mjs
cmp build/98/lock.json survival98/lock.json
node survival98/grade.mjs "${source_options[@]}"
cmp build/98/report.json survival98/report.json
python3 survival98/score.py "${source_options[@]}"
cmp build/98/independent.json survival98/independent.json
node adaptive99/data.mjs "${source_options[@]}"
cmp build/99/input.json adaptive99/input.json
lean adaptive99/Rules.lean
bash adaptive99/build.sh
bash tests/adaptive99-wasi.sh
node adaptive99/lock.mjs
cmp adaptive99/lock.json build/99/lock.json
node adaptive99/grade.mjs
python3 adaptive99/score.py
node tests/adaptive99.mjs
node adaptive99/pilot.mjs
cmp adaptive99/pilot.json build/99/pilot.json
cmp adaptive99/paths.json build/99/paths.json
node tests/adaptive99-pilot.mjs
node adaptive99/receipt.mjs saved
node adaptive99/validate.mjs --offline
for f in validation report independent model; do cmp "adaptive99/$f.json" "build/99/$f.json"; done
node adaptive99/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
python3 tests/intent92-fetch.py
for phase in intent92 adoption93 context94 calibrate95 revise96 compete97 survival98 adaptive99; do
  node "tests/$phase-settle.mjs"
  python3 "tests/$phase-publish.py"
  node "tests/$phase-ui.mjs"
done
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node adaptive99/receipt.mjs live
  node adaptive99/validate.mjs
  cmp build/99/validation.json adaptive99/validation.json
fi
echo "Phase 99 checks passed."
