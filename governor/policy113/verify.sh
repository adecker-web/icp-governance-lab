#!/usr/bin/env bash
# Run from governor/. These are local tests and optional read-only queries.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="${CORE:-$PWD/build/motoko/core/src}"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export PYTHONDONTWRITEBYTECODE=1
mkdir -p build/113
live=0
native=0
for opt in "$@";do
 case "$opt" in
  --live) live=1 ;;
  --native) native=1 ;;
  *) echo "Unknown option $opt" >&2; exit 1 ;;
 esac
done
if ((live));then
 node policy113/fetch.mjs
 python3 policy113/mask.py
 cmp build/113/masked.json policy113/masked.json
 cmp build/113/key.json policy113/key.json
else
 cp policy113/masked.json build/113/
fi
if ((native));then
 sha256sum -c - <<'SUM'
60dc9e1e8518d25317b6fc20725f35fd8690cc75ee306c2af6ca8701859f03d5  build/p5/positions.hpp
cd7ab4aa13acfb2521815f33cac515594897dfe1cb9844f8a66b235c76265e33  build/p5/vocab.bin
SUM
 python3 stall89/native.py restore
 python3 policy113/features.py
 python3 policy113/probes.py
 for f in vectors held challenge;do cmp "build/113/$f.json" "policy113/$f.json";done
fi
lean policy113/Rules.lean
bash policy113/build.sh
bash tests/policy113-wasi.sh
python3 policy113/audit.py
node tests/policy113-ui.mjs
node tests/proof112-ui.mjs
node build-ui.mjs
if ((live));then
 node policy113/reveal.mjs
 cmp build/113/history.json policy113/history.json
 node policy113/live.mjs
fi
