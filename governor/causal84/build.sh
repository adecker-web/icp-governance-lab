#!/usr/bin/env bash
set -euo pipefail
node causal84/compile.mjs
out=deploy/causal84/causal84
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" causal84/Lab.mo
sed 's/ *$//' "$out.did" >build/84/causal84.did
rm "$out.did"
node causal84/compile.mjs pin
for f in causal84.did manifest.json; do
 if test -e "causal84/$f"; then cmp "causal84/$f" "build/84/$f"; fi
done
