#!/usr/bin/env bash
# Run from governor/. No publications or deployments are made by this check.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104}
live=0
flags=()
for option in "$@";do
 case "$option" in
  --inputs)
   flags=(--inputs)
   node direction103/source.mjs --inputs
   cmp build/103/input.json direction103/input.json
   node paired102/events.mjs
   cmp build/102/events.json paired102/events.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
node joint104/source.mjs "${flags[@]}"
for f in fleet input;do cmp "build/104/$f.json" "joint104/$f.json";done
lean joint104/Rules.lean
lean joint104/Blend.lean
bash joint104/build.sh
bash tests/joint104-wasi.sh
node tests/joint104.mjs
node joint104/grade.mjs
node joint104/blend.mjs
python3 joint104/replay.py "${flags[@]}"
node joint104/validate.mjs saved
for f in report blend independent validation;do cmp "build/104/$f.json" "joint104/$f.json";done
node joint104/forward.mjs smoke
python3 tests/direction103-publish.py
python3 tests/joint104-publish.py
node tests/joint104-settle.mjs
node tests/direction103-ui.mjs
node tests/joint104-ui.mjs
node build-ui.mjs
if ((live));then
 node joint104/validate.mjs live
 cmp build/104/validation.json joint104/validation.json
fi
echo 'Phase 104 verified. No forecasts published or votes cast by these checks.'
