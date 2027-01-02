#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/127
# Reuse the locked Phase 126 kernel, changing only the number of fit rows.
sed 's/N=27,/N=86,/' scale126/fit.cpp >build/127/adapter.cpp
grep -q 'N=86,' build/127/adapter.cpp
common=(-O3 -std=c++20 -ffp-contract=off -fno-rtti -fno-exceptions)
wasm=(-target wasm32-freestanding -msimd128 -nostdlib -fno-stack-protector -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all)
"$CXX" "${common[@]}" build/127/adapter.cpp -o build/127/fit
zig c++ "${wasm[@]}" "${common[@]}" build/127/adapter.cpp -o build/127/fit.wasm
node risk127/train.mjs
if [[ -e risk127/adapter.json ]];then cmp risk127/adapter.json build/127/adapter.json;fi
zig c++ "${wasm[@]}" "${common[@]}" -Ibuild/127 risk127/timer.cpp -o build/127/timer.wasm
zig c++ "${wasm[@]}" "${common[@]}" -DSPLIT -Ibuild/127 risk127/timer.cpp -o build/127/partial.wasm
