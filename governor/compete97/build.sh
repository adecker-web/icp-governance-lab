#!/usr/bin/env bash
set -euo pipefail
node compete97/compile.mjs
out=deploy/compete97/compete97
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" compete97/Lab.mo
sed 's/ *$//' "$out.did" >build/97/compete97.did
rm "$out.did"
node compete97/compile.mjs pin
for f in compete97.did manifest.json; do
 if test -e "compete97/$f"; then cmp "compete97/$f" "build/97/$f"; fi
done
