#!/usr/bin/env bash
set -euo pipefail
node interactions78/compile.mjs
out=deploy/interactions78/interactions78
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" interactions78/Learner.mo
sed 's/ *$//' "$out.did" >build/78/interactions78.did
rm "$out.did"
node interactions78/compile.mjs pin
for f in interactions78.did manifest.json; do
 if test -e "interactions78/$f"; then cmp "interactions78/$f" "build/78/$f"; fi
done
