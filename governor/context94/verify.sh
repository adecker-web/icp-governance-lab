#!/usr/bin/env bash
# Run in governor/ with the toolchain documented in Phase 88.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/90 build/92 build/93 build/94
case "${1:-}" in
 --full) bash adoption93/verify.sh --full; python3 context94/source.py history; cmp context94/source.json build/94/source.json ;;
 --offline|--inputs|"") ;;
 *) echo "Expected --offline, --inputs, --full or no argument" >&2; exit 2 ;;
esac
if [[ "${1:-}" == "--inputs" || "${1:-}" == "--full" ]]; then
  node context94/data.mjs
  cmp context94/input.json build/94/input.json
  cmp context94/evidence.json build/94/evidence.json
  python3 context94/score.py
  cmp context94/independent.json build/94/independent.json
fi
lean context94/Rules.lean
bash context94/build.sh
bash tests/context94-wasi.sh
node context94/lock.mjs
cmp context94/lock.json build/94/lock.json
node context94/grade.mjs
node context94/diagnose.mjs
node tests/context94.mjs
node context94/receipt.mjs saved
node context94/validate.mjs --offline
for f in validation report diagnostics model; do cmp "context94/$f.json" "build/94/$f.json"; done
node context94/forward.mjs smoke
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
node tests/forecast87-week.mjs
if [[ "${1:-}" != "--offline" ]]; then
  node context94/receipt.mjs live
  node context94/validate.mjs
  cmp build/94/validation.json context94/validation.json
fi
echo "Phase 94 checks passed."
