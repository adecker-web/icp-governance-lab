#!/usr/bin/env bash
set -euo pipefail
node experts90/compile.mjs
out=deploy/experts90/experts90
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" experts90/Lab.mo
sed 's/ *$//' "$out.did" >build/90/experts90.did
rm "$out.did"
node experts90/compile.mjs pin
for f in experts90.did manifest.json; do
 if test -e "experts90/$f"; then cmp "experts90/$f" "build/90/$f"; fi
done
