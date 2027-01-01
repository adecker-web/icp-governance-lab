#!/usr/bin/env bash
# Run from governor/. Only the optional live step queries the public Lab.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102}
live=0
for option in "$@";do
 case "$option" in
  --inputs)
   node paired102/source.mjs
   cmp build/102/input.json paired102/input.json
   node paired102/events.mjs
   cmp build/102/events.json paired102/events.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2; exit 1 ;;
 esac
done
lean paired102/Rules.lean
bash paired102/build.sh
bash tests/paired102-wasi.sh
node tests/paired102.mjs
node paired102/grade.mjs
node paired102/diagnostic.mjs
cmp build/102/diagnostic.json paired102/diagnostic.json
python3 paired102/replay.py
node paired102/validate.mjs saved
for item in report independent validation;do
 cmp "build/102/$item.json" "paired102/$item.json"
done
node paired102/forward.mjs smoke
python3 tests/evidence101-publish.py
python3 tests/paired102-publish.py
node tests/paired102-settle.mjs
node tests/evidence101-ui.mjs
node tests/paired102-ui.mjs
node build-ui.mjs
if ((live));then
 node paired102/validate.mjs live
 cmp build/102/validation.json paired102/validation.json
fi
echo 'Phase 102 replay verified. No publication or voting.'
