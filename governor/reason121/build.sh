#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/121
node reason121/compile.mjs
out=deploy/reason121/reason121
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" reason121/Lab.mo
sed 's/ *$//' "$out.did" >build/121/reason121.did
rm "$out.did"
node reason121/compile.mjs pin
for f in reason121.did manifest.json;do
 if test -e "reason121/$f";then cmp "reason121/$f" "build/121/$f";fi
done
