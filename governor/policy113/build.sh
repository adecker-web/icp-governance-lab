#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/113
node policy113/seal.mjs
cmp policy113/lock.json build/113/lock.json
node policy113/test.mjs
cmp policy113/evaluation.json build/113/evaluation.json
node policy113/compile.mjs
out=deploy/policy113/policy113
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" policy113/Lab.mo
sed 's/ *$//' "$out.did" >build/113/policy113.did
rm "$out.did"
node policy113/compile.mjs pin
for f in policy113.did manifest.json;do
 if test -e "policy113/$f";then cmp "policy113/$f" "build/113/$f";fi
done
