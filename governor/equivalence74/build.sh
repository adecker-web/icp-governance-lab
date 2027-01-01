#!/usr/bin/env bash
set -euo pipefail
node equivalence74/compile.mjs
out=deploy/equivalence74/equivalence
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" equivalence74/Learner.mo
sed 's/ *$//' "$out.did" >build/74/equivalence.did
rm "$out.did"
node equivalence74/compile.mjs pin
for f in equivalence.did model.json manifest.json; do
 if test -e "equivalence74/$f"; then cmp "equivalence74/$f" "build/74/$f"; fi
done
