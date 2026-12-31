#!/usr/bin/env bash
# Run from governor after npm ci and installing ziglang 0.14.1.
set -euo pipefail
bash forecast63/deps.sh
export CORE="$PWD/build/motoko/core/src"
export PATH="$PWD/build/motoko:$(python3 -c 'import ziglang,os;print(os.path.dirname(ziglang.__file__))'):$PATH"
python3 rapid/deps.py
python3 rehearse67/fixture.py
