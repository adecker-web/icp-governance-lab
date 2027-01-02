#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/126
node scale126/compile.mjs
out=deploy/scale126/scale126
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" scale126/Lab.mo
sed 's/ *$//' "$out.did" >build/126/scale126.did
rm "$out.did"
node scale126/compile.mjs pin
for f in scale126.did manifest.json;do
 if test -e "scale126/$f";then cmp "scale126/$f" "build/126/$f";fi
done
