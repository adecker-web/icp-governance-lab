#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/68
sed -e '1i import Runtime "mo:core/Runtime";' -e 's@generation+=1;@generation+=1; Runtime.trap("injected interruption");@' -e 's@../integrated68/Safety@../../integrated68/Safety@' tests/Crash68.mo >build/68/Reject68.mo
moc --package core "$CORE" --release -o build/68/Crash68.wasm tests/Crash68.mo
moc --package core "$CORE" --release -o build/68/Reject68.wasm build/68/Reject68.mo
if [[ "${1:-}" != compile ]]; then node integrated68/crash.mjs; fi
