#!/usr/bin/env bash
set -euo pipefail
node intent92/compile.mjs
out=deploy/intent92/intent92
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" intent92/Lab.mo
sed 's/ *$//' "$out.did" >build/92/intent92.did
rm "$out.did"
node intent92/compile.mjs pin
for f in intent92.did manifest.json; do
 if test -e "intent92/$f"; then cmp "intent92/$f" "build/92/$f"; fi
done
