#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/107
node timing107/train.mjs
cmp build/107/lock.json timing107/lock.json
node timing107/compile.mjs
out=deploy/timing107/timing107
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" timing107/Lab.mo
sed 's/ *$//' "$out.did" >build/107/timing107.did
rm "$out.did"
node timing107/compile.mjs pin
for f in timing107.did manifest.json records.json;do
 if test -e "timing107/$f";then cmp "timing107/$f" "build/107/$f";fi
done
