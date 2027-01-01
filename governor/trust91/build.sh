#!/usr/bin/env bash
set -euo pipefail
node experts90/compile.mjs
node trust91/compile.mjs
out=deploy/trust91/trust91
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" trust91/Lab.mo
sed 's/ *$//' "$out.did" >build/91/trust91.did
rm "$out.did"
node trust91/compile.mjs pin
for f in trust91.did manifest.json; do
 if test -e "trust91/$f"; then cmp "trust91/$f" "build/91/$f"; fi
done
