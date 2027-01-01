#!/usr/bin/env bash
# Run in governor/ with the toolchain documented in Phase 88.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90 build/92 build/93
case "${1:-}" in
 --full) bash intent92/verify.sh --full ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node adoption93/data.mjs
  cmp adoption93/input.json build/93/input.json
  python3 adoption93/score.py
  cmp adoption93/independent.json build/93/independent.json
fi
lean adoption93/Rules.lean
bash adoption93/build.sh
bash tests/adoption93-wasi.sh
node adoption93/lock.mjs
cmp adoption93/lock.json build/93/lock.json
node adoption93/grade.mjs
node adoption93/diagnose.mjs
node tests/adoption93.mjs
node adoption93/receipt.mjs saved
node adoption93/validate.mjs --offline
for f in validation report diagnostics model; do cmp "adoption93/$f.json" "build/93/$f.json"; done
node adoption93/forward.mjs smoke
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
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node adoption93/receipt.mjs live
  node adoption93/validate.mjs
  cmp build/93/validation.json adoption93/validation.json
fi
echo "Phase 93 checks passed."
