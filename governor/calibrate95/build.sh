#!/usr/bin/env bash
set -euo pipefail
node calibrate95/compile.mjs
out=deploy/calibrate95/calibrate95
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" calibrate95/Lab.mo
sed 's/ *$//' "$out.did" >build/95/calibrate95.did
rm "$out.did"
node calibrate95/compile.mjs pin
for f in calibrate95.did manifest.json; do
 if test -e "calibrate95/$f"; then cmp "calibrate95/$f" "build/95/$f"; fi
done
