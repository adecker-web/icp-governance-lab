#!/usr/bin/env bash
set -euo pipefail
node world85/compile.mjs
out=deploy/world85/world85
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" world85/Lab.mo
sed 's/ *$//' "$out.did" >build/85/world85.did
rm "$out.did"
node world85/compile.mjs pin
for f in world85.did manifest.json; do
 if test -e "world85/$f"; then cmp "world85/$f" "build/85/$f"; fi
done
