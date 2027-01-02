#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/125
node watch125/compile.mjs
out=deploy/watch125/watch125
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" watch125/Lab.mo
sed 's/ *$//' "$out.did" >build/125/watch125.did
rm "$out.did"
node watch125/compile.mjs pin
for f in watch125.did manifest.json;do
 if test -e "watch125/$f";then cmp "watch125/$f" "build/125/$f";fi
done
