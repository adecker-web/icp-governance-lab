#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" != --cached ]];then bash mix108/capture.sh;fi
for mode in original compact;do
 flags=()
 if [[ "$mode" == compact ]];then flags=(-DCOMPACT);fi
 zig c++ -std=c++20 -target wasm32-freestanding -msimd128 -O3 -nostdlib -ffp-contract=off -fno-exceptions -fno-rtti -fno-stack-protector -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all "${flags[@]}" mix108/head.cpp -o "build/108/$mode.wasm"
done
node mix108/head.mjs
if test -f mix108/adapter.json;then cmp build/108/adapter.json mix108/adapter.json;fi
