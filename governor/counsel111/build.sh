#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/111
node paths80/compile.mjs
node counsel111/train.mjs
cmp build/111/lock.json counsel111/lock.json
node counsel111/compile.mjs
out=deploy/counsel111/counsel111
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" counsel111/Lab.mo
sed 's/ *$//' "$out.did" >build/111/counsel111.did
rm "$out.did"
node counsel111/compile.mjs pin
for f in counsel111.did manifest.json records.json;do
 if test -e "counsel111/$f";then cmp "counsel111/$f" "build/111/$f";fi
done
