#!/usr/bin/env bash
set -euo pipefail
[[ "$(zig version)" == '0.14.1' ]]
mkdir -p build/125
for q in 0 1;do
 for variant in scalar simd;do
  flags=(-fno-vectorize -fno-slp-vectorize)
  if [[ "$variant" == simd ]];then flags=(-msimd128);fi
  zig c++ -target wasm32-freestanding -std=c++20 -O3 -nostdlib -fno-builtin -fno-exceptions -fno-rtti \
   -fno-stack-protector -ffp-contract=off -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all \
   "${flags[@]}" -DQ8="$q" watch125/kernel.cpp -o "build/125/$q-$variant.wasm"
 done
done
node watch125/kernels.mjs "$@"
