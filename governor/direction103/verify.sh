#!/usr/bin/env bash
# From governor/. Build and score the policy without publishing a forecast.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103}
live=0
for option in "$@";do
 case "$option" in
  --inputs)
   node direction103/source.mjs --inputs
   node paired102/events.mjs
   cmp build/102/events.json paired102/events.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
node direction103/source.mjs
cmp build/103/input.json direction103/input.json
lean direction103/Rules.lean
lean direction103/Reach.lean
bash direction103/build.sh
bash tests/direction103-wasi.sh
node tests/direction103.mjs
node direction103/grade.mjs
node direction103/reach.mjs
cmp build/103/reach.json direction103/reach.json
python3 direction103/replay.py
node direction103/validate.mjs saved
for n in report independent validation;do cmp "build/103/$n.json" "direction103/$n.json";done
node direction103/forward.mjs smoke
python3 tests/paired102-publish.py
python3 tests/direction103-publish.py
node tests/direction103-settle.mjs
node tests/paired102-ui.mjs
node tests/direction103-ui.mjs
node build-ui.mjs
if ((live));then
 node direction103/validate.mjs live
 cmp build/103/validation.json direction103/validation.json
fi
echo 'Phase 103 verified. No forecasts published or votes cast by these checks.'
