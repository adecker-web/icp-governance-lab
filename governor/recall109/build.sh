#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/109
node recall109/train.mjs
cmp build/109/lock.json recall109/lock.json
node recall109/compile.mjs
out=deploy/recall109/recall109
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" recall109/Lab.mo
sed 's/ *$//' "$out.did" >build/109/recall109.did
rm "$out.did"
node recall109/compile.mjs pin
for f in recall109.did manifest.json records.json;do
 if test -e "recall109/$f";then cmp "recall109/$f" "build/109/$f";fi
done
