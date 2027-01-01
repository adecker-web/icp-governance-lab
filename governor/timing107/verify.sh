#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106,107}
live=0
flags=()
for option in "$@";do
 case "$option" in
  --inputs)
   flags=(--inputs)
   node joint104/source.mjs --inputs
   cmp build/104/input.json joint104/input.json
   node paired102/events.mjs
   cmp build/102/events.json paired102/events.json
   node event106/history.mjs
   cmp build/106/history.json event106/history.json
   node timing107/snapshot.mjs
   cmp build/107/snapshots.json timing107/snapshots.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
node event106/source.mjs "${flags[@]}"
if (( ${#flags[@]} ));then cmp build/106/seed.json event106/seed.json;fi
cmp build/106/input.json event106/input.json
node timing107/source.mjs "${flags[@]}"
lean timing107/Rules.lean
lean timing107/Relative.lean
bash timing107/build.sh
bash tests/timing107-wasi.sh
node tests/timing107.mjs
node timing107/grade.mjs
node timing107/diagnostic.mjs "${flags[@]}"
python3 timing107/replay.py "${flags[@]}"
python3 timing107/geometry.py
node timing107/check.mjs
node timing107/validate.mjs saved
for f in input validation report independent diagnostic requests geometry sensitivity;do
 cmp "build/107/$f.json" "timing107/$f.json"
done
node timing107/forward.mjs smoke
python3 tests/event106-publish.py
python3 tests/timing107-publish.py
node tests/timing107-settle.mjs
node tests/event106-ui.mjs
node tests/timing107-ui.mjs
node build-ui.mjs
if ((live));then
 node timing107/validate.mjs live
 cmp build/107/validation.json timing107/validation.json
fi
echo 'Phase 107 verified. No public forecasts or votes were issued by these checks.'
