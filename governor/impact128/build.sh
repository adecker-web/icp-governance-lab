#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/128
node impact128/compile.mjs
out=deploy/impact128/impact128
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" impact128/Lab.mo
sed 's/ *$//' "$out.did" >build/128/impact128.did
rm "$out.did"
node impact128/compile.mjs pin
for f in impact128.did manifest.json;do
 if test -e "impact128/$f";then cmp "impact128/$f" "build/128/$f";fi
done
