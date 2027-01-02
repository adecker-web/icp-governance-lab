#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/120
node ensemble120/compile.mjs
out=deploy/ensemble120/ensemble120
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" ensemble120/Lab.mo
sed 's/ *$//' "$out.did" >build/120/ensemble120.did
rm "$out.did"
node ensemble120/compile.mjs pin
for f in ensemble120.did manifest.json;do
 if test -e "ensemble120/$f";then cmp "ensemble120/$f" "build/120/$f";fi
done
