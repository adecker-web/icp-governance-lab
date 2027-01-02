#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106,107,108}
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
lean mix108/Rules.lean
bash mix108/build.sh
bash tests/mix108-wasi.sh
node tests/mix108.mjs
node mix108/grade.mjs
python3 mix108/replay.py "${flags[@]}"
node mix108/rehearsal.mjs
node mix108/validate.mjs saved
for f in input validation report independent rehearsal;do
 cmp "build/108/$f.json" "mix108/$f.json"
done
node mix108/forward.mjs smoke
python3 tests/timing107-publish.py
python3 tests/mix108-publish.py
node tests/mix108-settle.mjs
node tests/timing107-ui.mjs
node tests/mix108-ui.mjs
node build-ui.mjs
if ((live));then
 node mix108/validate.mjs live
 cmp build/108/validation.json mix108/validation.json
fi
echo 'Phase 108 verified. No public forecasts or votes were issued by these checks.'
