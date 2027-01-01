#!/usr/bin/env bash
# Run from governor/. No publications or deployments are made by this check.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/{98,99,100,101,102,103,104,105}
live=0
flags=()
for option in "$@";do
 case "$option" in
  --inputs)
   flags=(--inputs)
   node joint104/source.mjs --inputs
   cmp build/104/input.json joint104/input.json
   node paired102/events.mjs
   cmp build/102/events.json paired102/events.json ;;
  --live) live=1 ;;
  *) echo "Unknown option $option" >&2;exit 1 ;;
 esac
done
node transfer105/source.mjs "${flags[@]}"
cmp build/105/input.json transfer105/input.json
lean transfer105/Rules.lean
bash transfer105/build.sh
bash tests/transfer105-wasi.sh
node tests/transfer105.mjs
node transfer105/grade.mjs
node transfer105/rolling.mjs
node transfer105/trace.mjs "${flags[@]}"
python3 transfer105/replay.py "${flags[@]}"
node transfer105/validate.mjs saved
for f in report paths trace rolling independent validation;do cmp "build/105/$f.json" "transfer105/$f.json";done
node transfer105/forward.mjs smoke
python3 tests/joint104-publish.py
python3 tests/transfer105-publish.py
node tests/transfer105-settle.mjs
node tests/joint104-ui.mjs
node tests/transfer105-ui.mjs
node build-ui.mjs
if ((live));then
 node transfer105/validate.mjs live
 cmp build/105/validation.json transfer105/validation.json
fi
echo 'Phase 105 verified. No forecasts published or votes cast by these checks.'
