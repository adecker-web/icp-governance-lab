#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/119
node adaptive119/compile.mjs
out=deploy/adaptive119/adaptive119
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" adaptive119/Lab.mo
sed 's/ *$//' "$out.did" >build/119/adaptive119.did
rm "$out.did"
node adaptive119/compile.mjs pin
for f in adaptive119.did manifest.json;do
 if test -e "adaptive119/$f";then cmp "adaptive119/$f" "build/119/$f";fi
done
