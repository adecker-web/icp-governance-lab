#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/129
node reader129/compile.mjs
out=deploy/reader129/reader129
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" reader129/Lab.mo
sed 's/ *$//' "$out.did" >build/129/reader129.did
rm "$out.did"
node reader129/compile.mjs pin
for f in reader129.did manifest.json;do
 if test -e "reader129/$f";then cmp "reader129/$f" "build/129/$f";fi
done
