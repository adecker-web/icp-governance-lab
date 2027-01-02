#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/130
args=(-O3 -std=c++20 -ffp-contract=off -fno-rtti -fno-exceptions)
"$CXX" "${args[@]}" resolve130/kernel.cpp -o build/130/kernel
zig c++ "${args[@]}" -target wasm32-freestanding -msimd128 -nostdlib -fno-stack-protector \
 -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all resolve130/kernel.cpp -o build/130/kernel.wasm
