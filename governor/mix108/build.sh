#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/108
node mix108/train.mjs
cmp build/108/lock.json mix108/lock.json
node mix108/compile.mjs
out=deploy/mix108/mix108
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" mix108/Lab.mo
sed 's/ *$//' "$out.did" >build/108/mix108.did
rm "$out.did"
node mix108/compile.mjs pin
for f in mix108.did manifest.json records.json;do
 if test -e "mix108/$f";then cmp "mix108/$f" "build/108/$f";fi
done
