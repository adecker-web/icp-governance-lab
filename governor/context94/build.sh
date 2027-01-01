#!/usr/bin/env bash
set -euo pipefail
node context94/compile.mjs
out=deploy/context94/context94
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" context94/Lab.mo
sed 's/ *$//' "$out.did" >build/94/context94.did
rm "$out.did"
node context94/compile.mjs pin
for f in context94.did manifest.json; do
 if test -e "context94/$f"; then cmp "context94/$f" "build/94/$f"; fi
done
