#!/usr/bin/env bash
set -euo pipefail
node adoption93/compile.mjs
out=deploy/adoption93/adoption93
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" adoption93/Lab.mo
sed 's/ *$//' "$out.did" >build/93/adoption93.did
rm "$out.did"
node adoption93/compile.mjs pin
for f in adoption93.did manifest.json; do
 if test -e "adoption93/$f"; then cmp "adoption93/$f" "build/93/$f"; fi
done
