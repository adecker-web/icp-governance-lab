#!/usr/bin/env bash
# From governor/. Rebuild the certified checkpoint and compare both implementations.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101}
live=0
for option in "$@"; do
 case "$option" in
  --inputs)
   node adaptive99/data.mjs --inputs
   cmp build/99/input.json adaptive99/input.json ;;
  --decoder)
   bash evidence101/run.sh
   python3 evidence101/ternary.py
   for f in native wasm;do cmp "build/101/decoder/$f.json" "evidence101/$f.json";done
   cmp build/101/ternary.json evidence101/ternary.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
python3 bounded100/score.py
cmp build/100/independent.json bounded100/independent.json
lean evidence101/Rules.lean
bash evidence101/build.sh
bash tests/evidence101-wasi.sh
node tests/evidence101.mjs
lean evidence101/Reach.lean
node evidence101/reach.mjs
cmp build/101/reach.json evidence101/reach.json
node evidence101/grade.mjs
cmp build/101/report.json evidence101/report.json
python3 evidence101/replay.py
cmp build/101/independent.json evidence101/independent.json
node evidence101/validate.mjs saved
cmp build/101/validation.json evidence101/validation.json
node evidence101/forward.mjs smoke
python3 tests/bounded100-publish.py
python3 tests/evidence101-publish.py
node tests/evidence101-settle.mjs
node tests/bounded100-ui.mjs
node tests/evidence101-ui.mjs
node build-ui.mjs
if ((live));then
 node evidence101/validate.mjs live
 cmp build/101/validation.json evidence101/validation.json
fi
echo 'Phase 101 verified. No issuance or votes.'
