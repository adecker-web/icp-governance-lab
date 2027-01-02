#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/127
node risk127/compile.mjs
out=deploy/risk127/risk127
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" risk127/Lab.mo
sed 's/ *$//' "$out.did" >build/127/risk127.did
rm "$out.did"
node risk127/compile.mjs pin
for f in risk127.did manifest.json;do
 if test -e "risk127/$f";then cmp "risk127/$f" "build/127/$f";fi
done
