#!/usr/bin/env bash
set -euo pipefail
node survival98/compile.mjs
cmp survival98/model.json build/98/model.json
node adaptive99/compile.mjs
cmp adaptive99/model.json build/99/model.json
node bounded100/compile.mjs
out=deploy/bounded100/bounded100
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" bounded100/Lab.mo
sed 's/ *$//' "$out.did" >build/100/bounded100.did
rm "$out.did"
node bounded100/compile.mjs pin
for f in bounded100.did manifest.json; do
 if test -e "bounded100/$f"; then cmp "bounded100/$f" "build/100/$f"; fi
done
