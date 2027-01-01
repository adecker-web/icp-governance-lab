#!/usr/bin/env bash
# From governor/ with the Phase 87 toolchain and Phase 51 checkpoint inputs.
set -euo pipefail
export PATH="$PWD/build/motoko:$PATH"
export CORE="$PWD/build/motoko/core/src"
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
mkdir -p build/88
if [[ "${1:-}" == "--full" ]]; then
  bash forecast87/verify.sh --inputs
  node gen51/fixtures.mjs
  node select88/panel.mjs
  python3 select88/decoder.py tune
  python3 select88/decoder.py retention
  for n in panel basis decoder retention; do cmp "build/88/$n.json" "select88/$n.json"; done
fi
node tests/select88.mjs
node tests/select88-forward.mjs
python3 select88/audit.py
lean select88/Rules.lean
bash select88/build.sh
bash tests/select88-wasi.sh
node select88/lock.mjs
cmp build/88/lock.json select88/lock.json
if [[ "${1:-}" == "--full" ]]; then
  python3 select88/score.py
  node select88/replay.mjs
  cmp build/88/independent.json select88/independent.json
  node select88/grade.mjs
else
  node select88/grade.mjs --offline
fi
node select88/diagnose.mjs
node select88/validate.mjs --offline
for n in validation diagnostics model report; do cmp "build/88/$n.json" "select88/$n.json"; done
node tests/select88-ui.mjs
node tests/forecast87-week.mjs
node tests/predictive86-week.mjs
node select88/receipt.mjs saved
if [[ "${1:-}" != "--offline" ]]; then
  node select88/receipt.mjs live
  node select88/validate.mjs
  cmp build/88/validation.json select88/validation.json
fi
