#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/122
node blind122/compile.mjs
out=deploy/blind122/blind122
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" blind122/Lab.mo
sed 's/ *$//' "$out.did" >build/122/blind122.did
rm "$out.did"
node blind122/compile.mjs pin
for f in blind122.did manifest.json;do
 if test -e "blind122/$f";then cmp "blind122/$f" "build/122/$f";fi
done
