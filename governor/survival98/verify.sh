#!/usr/bin/env bash
# Run from governor/ using the Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{90,92,93,94,95,96,97,98}
case "${1:-}" in
 --full) bash compete97/verify.sh --full ;;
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
lean survival98/Rules.lean
bash survival98/build.sh
bash tests/survival98-wasi.sh
node survival98/lock.mjs
cmp survival98/lock.json build/98/lock.json
node survival98/diagnose.mjs
node survival98/grade.mjs "${source_options[@]}"
python3 survival98/score.py "${source_options[@]}"
node tests/survival98.mjs
node survival98/receipt.mjs saved
node survival98/validate.mjs --offline
for f in validation report diagnostics independent model; do cmp "survival98/$f.json" "build/98/$f.json"; done
node survival98/forward.mjs smoke
python3 tests/stall89-witness.py
python3 tests/stall89-publish.py
python3 tests/experts90-publish.py
node tests/trust91-settle.mjs
python3 tests/trust91-publish.py
python3 tests/intent92-fetch.py
for phase in intent92 adoption93 context94 calibrate95 revise96 compete97 survival98; do
  node "tests/$phase-settle.mjs"
  python3 "tests/$phase-publish.py"
  node "tests/$phase-ui.mjs"
done
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node survival98/receipt.mjs live
  node survival98/validate.mjs
  cmp build/98/validation.json survival98/validation.json
fi
echo "Phase 98 checks passed."
