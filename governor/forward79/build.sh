#!/usr/bin/env bash
set -euo pipefail
node forward79/compile.mjs
out=deploy/forward79/forward79
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" forward79/Forward.mo
sed 's/ *$//' "$out.did" >build/79/forward79.did
rm "$out.did"
node forward79/compile.mjs pin
for f in forward79.did manifest.json; do
 if test -e "forward79/$f"; then cmp "forward79/$f" "build/79/$f"; fi
done
