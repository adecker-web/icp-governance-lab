#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/105
node transfer105/train.mjs
cmp build/105/lock.json transfer105/lock.json
node transfer105/compile.mjs
out=deploy/transfer105/transfer105
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" transfer105/Lab.mo
sed 's/ *$//' "$out.did" >build/105/transfer105.did
rm "$out.did"
node transfer105/compile.mjs pin
for f in transfer105.did manifest.json records.json;do
 if test -e "transfer105/$f";then cmp "transfer105/$f" "build/105/$f";fi
done
