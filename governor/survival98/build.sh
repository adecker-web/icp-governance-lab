#!/usr/bin/env bash
set -euo pipefail
node survival98/compile.mjs
out=deploy/survival98/survival98
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" survival98/Lab.mo
sed 's/ *$//' "$out.did" >build/98/survival98.did
rm "$out.did"
node survival98/compile.mjs pin
for f in survival98.did manifest.json; do
 if test -e "survival98/$f"; then cmp "survival98/$f" "build/98/$f"; fi
done
