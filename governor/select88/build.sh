#!/usr/bin/env bash
set -euo pipefail
node select88/compile.mjs
out=deploy/select88/select88
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" select88/Lab.mo
sed 's/ *$//' "$out.did" >build/88/select88.did
rm "$out.did"
node select88/compile.mjs pin
for f in select88.did manifest.json; do
 if test -e "select88/$f"; then cmp "select88/$f" "build/88/$f"; fi
done
