#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/116
node effects116/compile.mjs
out=deploy/effects116/effects116
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" effects116/Lab.mo
sed 's/ *$//' "$out.did" >build/116/effects116.did
rm "$out.did"
node effects116/compile.mjs pin
for f in effects116.did manifest.json;do
 if test -e "effects116/$f";then cmp "effects116/$f" "build/116/$f";fi
done
