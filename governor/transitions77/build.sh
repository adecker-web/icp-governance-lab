#!/usr/bin/env bash
set -euo pipefail
node transitions77/compile.mjs
out=deploy/transitions77/transitions77
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" transitions77/Learner.mo
sed 's/ *$//' "$out.did" >build/77/transitions77.did
rm "$out.did"
node transitions77/compile.mjs pin
for f in transitions77.did manifest.json; do
 if test -e "transitions77/$f"; then cmp "transitions77/$f" "build/77/$f"; fi
done
