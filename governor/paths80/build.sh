#!/usr/bin/env bash
set -euo pipefail
node paths80/compile.mjs
out=deploy/paths80/paths80
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" paths80/Learner.mo
sed 's/ *$//' "$out.did" >build/80/paths80.did
rm "$out.did"
node paths80/compile.mjs pin
for f in paths80.did manifest.json; do
 if test -e "paths80/$f"; then cmp "paths80/$f" "build/80/$f"; fi
done
