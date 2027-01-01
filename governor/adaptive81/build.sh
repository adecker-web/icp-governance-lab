#!/usr/bin/env bash
set -euo pipefail
node adaptive81/compile.mjs
out=deploy/adaptive81/adaptive81
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" adaptive81/Planner.mo
sed 's/ *$//' "$out.did" >build/81/adaptive81.did
rm "$out.did"
node adaptive81/compile.mjs pin
for f in adaptive81.did manifest.json; do
 if test -e "adaptive81/$f"; then cmp "adaptive81/$f" "build/81/$f"; fi
done
