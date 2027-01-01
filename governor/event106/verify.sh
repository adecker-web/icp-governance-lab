#!/usr/bin/env bash
# Run from governor/. No deployment or publication to a public branch.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105,106}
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
   cmp build/106/history.json event106/history.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
node event106/source.mjs "${flags[@]}"
if (( ${#flags[@]} ));then cmp build/106/seed.json event106/seed.json;fi
cmp build/106/input.json event106/input.json
lean event106/Rules.lean
bash event106/build.sh
bash tests/event106-wasi.sh
node tests/event106.mjs
node event106/grade.mjs
python3 event106/replay.py "${flags[@]}"
node event106/validate.mjs saved
for f in report independent validation;do cmp "build/106/$f.json" "event106/$f.json";done
node event106/forward.mjs smoke
python3 tests/transfer105-publish.py
python3 tests/event106-publish.py
node tests/event106-settle.mjs
node tests/transfer105-ui.mjs
node tests/event106-ui.mjs
node build-ui.mjs
if ((live));then
 node event106/validate.mjs live
 cmp build/106/validation.json event106/validation.json
fi
echo 'Phase 106 verified. No public forecasts or votes were issued by these checks.'
