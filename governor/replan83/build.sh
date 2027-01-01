#!/usr/bin/env bash
set -euo pipefail
node replan83/compile.mjs
out=deploy/replan83/replan83
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" replan83/Lab.mo
sed 's/ *$//' "$out.did" >build/83/replan83.did
rm "$out.did"
node replan83/compile.mjs pin
for f in replan83.did manifest.json; do
 if test -e "replan83/$f"; then cmp "replan83/$f" "build/83/$f"; fi
done
