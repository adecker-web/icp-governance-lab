set -euo pipefail
python3 evidence101/native.py
d=build/101/decoder
zig cc -target wasm32-freestanding -c -o "$d/weights.o" "$d/weights.S"
zig c++ -std=c++20 -target wasm32-freestanding -msimd128 -mbulk-memory -O3 -nostdlib -fno-exceptions -fno-rtti -fno-builtin -ffp-contract=off -fno-stack-protector -Ispecialist -Ibuild/p5 -Wl,--no-entry -Wl,--export-memory -Wl,-z,stack-size=262144 -Wl,--strip-all -o "$d/decoder.wasm" evidence101/wasm.cpp "$d/weights.o"
node evidence101/cross.mjs
