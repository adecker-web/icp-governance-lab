#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/104
node joint104/train.mjs
cmp build/104/lock.json joint104/lock.json
node joint104/compile.mjs
out=deploy/joint104/joint104
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" joint104/Lab.mo
sed 's/ *$//' "$out.did" >build/104/joint104.did
rm "$out.did"
node joint104/compile.mjs pin
for f in joint104.did manifest.json records.json;do
 if test -e "joint104/$f";then cmp "joint104/$f" "build/104/$f";fi
done
