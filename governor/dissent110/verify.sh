#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106,107,108,109,110}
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
cmp build/107/input.json timing107/input.json
node mix108/source.mjs "${flags[@]}"
if (( ${#flags[@]} ));then cmp build/108/fleets.json mix108/fleets.json;fi
cmp build/108/input.json mix108/input.json
node recall109/source.mjs
cmp build/109/input.json recall109/input.json
node dissent110/source.mjs
lean dissent110/Rules.lean
bash dissent110/build.sh
bash tests/dissent110-wasi.sh
node tests/dissent110.mjs
node dissent110/grade.mjs
node dissent110/stress.mjs
python3 tests/dissent110-stress.py "${flags[@]}"
node dissent110/validate.mjs saved
for f in input validation report independent stress;do
 cmp "build/110/$f.json" "dissent110/$f.json"
done
node dissent110/forward.mjs smoke
python3 tests/dissent110-publish.py
python3 tests/recall109-publish.py
node tests/dissent110-settle.mjs
node tests/dissent110-ui.mjs
node tests/recall109-ui.mjs
node build-ui.mjs
if ((live));then
 node dissent110/validate.mjs live
 cmp build/110/validation.json dissent110/validation.json
fi
echo 'Phase 110 verified. No public forecasts or votes were issued by these checks.'
