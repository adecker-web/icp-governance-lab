#!/usr/bin/env bash
set -euo pipefail
# Run from governor/. No deployment credentials are required.
mkdir -p build/52
python3 expert42/restore.py
python3 sgm2/train.py --native
python3 sgm3/build.py
python3 -c "import sys;sys.path.insert(0,'gen51');from infer import install;install()"
