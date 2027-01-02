#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/117
node behavior117/compile.mjs
out=deploy/behavior117/behavior117
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" behavior117/Lab.mo
sed 's/ *$//' "$out.did" >build/117/behavior117.did
rm "$out.did"
node behavior117/compile.mjs pin
for f in behavior117.did manifest.json;do
 if test -e "behavior117/$f";then cmp "behavior117/$f" "build/117/$f";fi
done
