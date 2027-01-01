#!/usr/bin/env bash
set -euo pipefail
node grounded76/compile.mjs
out=deploy/grounded76/grounded
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" grounded76/Learner.mo
sed 's/ *$//' "$out.did" >build/76/grounded.did
rm "$out.did"
node grounded76/compile.mjs pin
for f in grounded.did manifest.json; do
 if test -e "grounded76/$f"; then cmp "grounded76/$f" "build/76/$f"; fi
done
