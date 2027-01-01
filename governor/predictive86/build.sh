#!/usr/bin/env bash
set -euo pipefail
node predictive86/compile.mjs
out=deploy/predictive86/predictive86
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" predictive86/Lab.mo
sed 's/ *$//' "$out.did" >build/86/predictive86.did
rm "$out.did"
node predictive86/compile.mjs pin
for f in predictive86.did manifest.json; do
 if test -e "predictive86/$f"; then cmp "predictive86/$f" "build/86/$f"; fi
done
