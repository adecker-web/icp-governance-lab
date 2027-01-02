#!/usr/bin/env bash
# Local reproduction from governor/. Optional live queries are read only.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
mkdir -p build/113 build/114
native=0
live=0
for arg in "$@";do
 case "$arg" in
  --native) native=1 ;;
  --live) live=1 ;;
  *) echo "Unknown option $arg" >&2;exit 1 ;;
 esac
done
if ((native));then
 sha256sum -c - <<'SUM'
60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5  build/p5/positions.hpp
cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33  build/p5/vocab.bin
SUM
 python3 stall89/native.py restore
 python3 policy114/encode.py train
 python3 policy114/encode.py test
 for f in extra exam;do cmp "build/114/$f.json" "policy114/$f.json";done
 python3 policy114/pool.py fit review confirm
fi
python3 policy114/ridge.py
cmp build/114/ridge.json policy114/ridge.json
lean policy114/Rules.lean
bash policy114/build.sh
bash tests/policy114-wasi.sh
python3 policy114/audit.py
node tests/policy114-ui.mjs
node tests/policy113-ui.mjs
node build-ui.mjs
if ((live));then
 node policy113/fetch.mjs
 python3 policy113/mask.py
 for f in masked key;do cmp "build/113/$f.json" "policy113/$f.json";done
 python3 policy114/check-source.py
 node policy114/live.mjs
fi
