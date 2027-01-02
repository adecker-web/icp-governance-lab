#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/124
node rebuild124/compile.mjs
out=deploy/rebuild124/rebuild124
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" rebuild124/Lab.mo
sed 's/ *$//' "$out.did" >build/124/rebuild124.did
rm "$out.did"
node rebuild124/compile.mjs pin
for f in rebuild124.did manifest.json;do
 if test -e "rebuild124/$f";then cmp "rebuild124/$f" "build/124/$f";fi
done
