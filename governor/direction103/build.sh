#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/103
node direction103/train.mjs
cmp build/103/lock.json direction103/lock.json
node direction103/compile.mjs
out=deploy/direction103/direction103
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" direction103/Lab.mo
sed 's/ *$//' "$out.did" >build/103/direction103.did
rm "$out.did"
node direction103/compile.mjs pin
for f in direction103.did manifest.json records.json;do
 if test -e "direction103/$f";then cmp "direction103/$f" "build/103/$f";fi
done
