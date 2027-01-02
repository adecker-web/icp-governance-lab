#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106,107,108,109,110,111}
live=0
native=0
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
  --native) native=1 ;;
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
cmp build/110/input.json dissent110/input.json
if ((native));then
 python3 stall89/native.py restore
 python3 counsel111/features.py
 cmp build/111/activations.json counsel111/activations.json
 node counsel111/contrast.mjs --encode
 cmp build/111/contrast-input.json counsel111/contrast-input.json
fi
node counsel111/source.mjs
lean counsel111/Rules.lean
bash counsel111/build.sh
bash tests/counsel111-wasi.sh
node tests/counsel111.mjs
node counsel111/grade.mjs
node counsel111/audit.mjs
node counsel111/selfplay.mjs
node counsel111/contrast.mjs
python3 counsel111/replay.py "${flags[@]}"
node counsel111/validate.mjs saved
for f in input validation report independent audit contrast selfplay;do
 cmp "build/111/$f.json" "counsel111/$f.json"
done
node counsel111/forward.mjs smoke
python3 tests/counsel111-publish.py
python3 tests/dissent110-publish.py
node tests/counsel111-settle.mjs
node tests/counsel111-ui.mjs
node tests/dissent110-ui.mjs
node build-ui.mjs
if ((live));then
 node counsel111/validate.mjs live
 cmp build/111/validation.json counsel111/validation.json
 node counsel111/contrast.mjs --live
 cmp build/111/contrast.json counsel111/contrast.json
fi
echo 'Phase 111 verified. These checks cannot publish forecasts or cast votes.'
