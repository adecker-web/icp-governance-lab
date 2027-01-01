#!/usr/bin/env bash
set -euo pipefail
node revise96/compile.mjs
out=deploy/revise96/revise96
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" revise96/Lab.mo
sed 's/ *$//' "$out.did" >build/96/revise96.did
rm "$out.did"
node revise96/compile.mjs pin
for f in revise96.did manifest.json; do
 if test -e "revise96/$f"; then cmp "revise96/$f" "build/96/$f"; fi
done
