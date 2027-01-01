#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/102
node paired102/train.mjs
cmp build/102/lock.json paired102/lock.json
node paired102/compile.mjs
out=deploy/paired102/paired102
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" paired102/Lab.mo
sed 's/ *$//' "$out.did" >build/102/paired102.did
rm "$out.did"
node paired102/compile.mjs pin
for f in paired102.did manifest.json records.json;do
 if test -e "paired102/$f";then cmp "paired102/$f" "build/102/$f";fi
done
