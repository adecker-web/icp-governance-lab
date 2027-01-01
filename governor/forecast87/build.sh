#!/usr/bin/env bash
set -euo pipefail
node forecast87/compile.mjs
out=deploy/forecast87/forecast87
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" forecast87/Lab.mo
sed 's/ *$//' "$out.did" >build/87/forecast87.did
rm "$out.did"
node forecast87/compile.mjs pin
for f in forecast87.did manifest.json; do
 if test -e "forecast87/$f"; then cmp "forecast87/$f" "build/87/$f"; fi
done
