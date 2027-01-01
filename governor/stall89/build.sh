#!/usr/bin/env bash
set -euo pipefail
node stall89/compile.mjs
out=deploy/stall89/stall89
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" stall89/Lab.mo
sed 's/ *$//' "$out.did" >build/89/stall89.did
rm "$out.did"
node stall89/compile.mjs pin
for f in stall89.did manifest.json; do
 if test -e "stall89/$f"; then cmp "stall89/$f" "build/89/$f"; fi
done
