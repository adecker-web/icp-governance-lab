#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/110
node dissent110/train.mjs
cmp build/110/lock.json dissent110/lock.json
node dissent110/compile.mjs
out=deploy/dissent110/dissent110
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" dissent110/Lab.mo
sed 's/ *$//' "$out.did" >build/110/dissent110.did
rm "$out.did"
node dissent110/compile.mjs pin
for f in dissent110.did manifest.json records.json;do
 if test -e "dissent110/$f";then cmp "dissent110/$f" "build/110/$f";fi
done
