#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106,107,108,109,110,111,112}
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
node counsel111/source.mjs
cmp build/111/input.json counsel111/input.json
node proof112/source.mjs
node proof112/archive.mjs "${flags[@]}"
if ((native));then
 python3 stall89/native.py restore
 python3 proof112/features.py
 cmp build/112/features.json proof112/features.json
 python3 proof112/rephrase.py
 cmp build/112/paraphrases.json proof112/paraphrases.json
fi
lean proof112/Rules.lean
bash proof112/build.sh
cmp build/112/records.json proof112/records.json
bash tests/proof112-wasi.sh
node proof112/grade.mjs
node proof112/audit.mjs
node proof112/wording.mjs
node tests/proof112.mjs
python3 proof112/replay.py "${flags[@]}"
node proof112/validate.mjs saved
for f in input archive report audit wording independent validation;do
 cmp "build/112/$f.json" "proof112/$f.json"
done
node proof112/forward.mjs smoke
python3 tests/proof112-publish.py
python3 tests/counsel111-publish.py
node tests/proof112-settle.mjs
node tests/counsel111-ui.mjs
node tests/proof112-ui.mjs
node build-ui.mjs
if ((live));then
 node proof112/validate.mjs live
 node proof112/motions.mjs
 node proof112/mandates.mjs
 python3 proof112/outcomes.py
 for f in validation policy mandates outcomes;do cmp "build/112/$f.json" "proof112/$f.json";done
fi
echo 'Phase 112 verified. These checks cannot publish forecasts or cast votes.'
