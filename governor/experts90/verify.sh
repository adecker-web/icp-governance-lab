#!/usr/bin/env bash
# Run from governor/ with the pinned Phase 88 toolchain.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90
case "${1:-}" in
 --full) bash stall89/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
node tests/experts90.mjs
lean experts90/Rules.lean
bash experts90/build.sh
bash tests/experts90-wasi.sh
node experts90/lock.mjs
cmp build/90/lock.json experts90/lock.json
if [[ "${1:-}" == "--full" || "${1:-}" == "--inputs" ]]; then
  node experts90/data.mjs
  cmp build/90/input.json experts90/input.json
  python3 experts90/score.py
  cmp build/90/independent.json experts90/independent.json
  node experts90/grade.mjs
else
  node experts90/grade.mjs --offline
fi
node experts90/receipt.mjs saved
node experts90/validate.mjs --offline
for f in validation report model; do cmp "experts90/$f.json" "build/90/$f.json"; done
node experts90/forward.mjs smoke
node tests/stall89-settle.mjs
python3 tests/stall89-publish.py
python3 tests/stall89-witness.py
node tests/experts90-settle.mjs
python3 tests/experts90-publish.py
node tests/experts90-ui.mjs
node tests/stall89-ui.mjs
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node experts90/receipt.mjs live
  node experts90/validate.mjs
  cmp build/90/validation.json experts90/validation.json
fi
echo "Phase 90 checks passed."
