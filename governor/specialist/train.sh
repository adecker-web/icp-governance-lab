#!/bin/sh
set -eu
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-6} OPENBLAS_NUM_THREADS=1
base=build/p5
python3 specialist/pack.py
python3 specialist/cases.py
g++ -c -o "$base/weights.o" specialist/weights.S
native() {
  g++ -std=c++20 -O3 -msse4.1 -ffp-contract=off -fopenmp specialist/native.cpp "$base/weights.o" "$@"
}
native -DFIT -o "$base/fit"
"$base/fit" < "$base/train.tsv" > "$base/hidden.f32"
python3 specialist/fit.py
native -o "$base/infer"
"$base/infer" < "$base/check.tsv" > "$base/results.txt"
paste "$base/check.tsv" "$base/results.txt" | cut -c1-200
sha256sum "$base/adapter.hpp"
