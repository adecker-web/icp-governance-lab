#!/usr/bin/env bash
set -euo pipefail
node survival98/compile.mjs
cmp survival98/model.json build/98/model.json
node adaptive99/compile.mjs
out=deploy/adaptive99/adaptive99
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" adaptive99/Lab.mo
sed 's/ *$//' "$out.did" >build/99/adaptive99.did
rm "$out.did"
node adaptive99/compile.mjs pin
for f in adaptive99.did manifest.json; do
 if test -e "adaptive99/$f"; then cmp "adaptive99/$f" "build/99/$f"; fi
done
