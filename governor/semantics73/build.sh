#!/usr/bin/env bash
set -euo pipefail
node semantics73/compile.mjs
out=deploy/semantics73/semantics
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" semantics73/Learner.mo
sed 's/ *$//' "$out.did" >build/73/semantics.did
rm "$out.did"
node semantics73/compile.mjs pin
for f in semantics.did model.json manifest.json; do
 if test -e "semantics73/$f"; then cmp "semantics73/$f" "build/73/$f"; fi
done
