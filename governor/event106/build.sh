#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/106
node event106/train.mjs
cmp build/106/lock.json event106/lock.json
node event106/compile.mjs
out=deploy/event106/event106
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" event106/Lab.mo
sed 's/ *$//' "$out.did" >build/106/event106.did
rm "$out.did"
node event106/compile.mjs pin
for f in event106.did manifest.json records.json;do
 if test -e "event106/$f";then cmp "event106/$f" "build/106/$f";fi
done
