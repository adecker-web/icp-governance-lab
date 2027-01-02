#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/123
node trace123/compile.mjs
out=deploy/trace123/trace123
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" trace123/Lab.mo
sed 's/ *$//' "$out.did" >build/123/trace123.did
rm "$out.did"
node trace123/compile.mjs pin
for f in trace123.did manifest.json;do
 if test -e "trace123/$f";then cmp "trace123/$f" "build/123/$f";fi
done
