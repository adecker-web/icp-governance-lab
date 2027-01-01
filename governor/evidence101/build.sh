#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/101
node evidence101/train.mjs
cmp build/101/lock.json evidence101/lock.json
node evidence101/compile.mjs
out=deploy/evidence101/evidence101
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" evidence101/Lab.mo
sed 's/ *$//' "$out.did" >build/101/evidence101.did
rm "$out.did"
node evidence101/compile.mjs pin
for f in evidence101.did manifest.json records.json;do
 if test -e "evidence101/$f";then cmp "evidence101/$f" "build/101/$f";fi
done
