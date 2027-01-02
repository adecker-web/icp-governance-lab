#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/126
common=(-O3 -std=c++20 -ffp-contract=off -fno-rtti -fno-exceptions scale126/fit.cpp)
"${CXX:-g++}" "${common[@]}" -o build/126/fit
zig c++ -target wasm32-freestanding -msimd128 "${common[@]}" -nostdlib -fno-stack-protector -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all -o build/126/fit.wasm
node scale126/train.mjs
if [[ -e scale126/adapter.json ]];then cmp scale126/adapter.json build/126/adapter.json;fi
