#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/115
node evidence115/compile.mjs
out=deploy/evidence115/evidence115
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" evidence115/Lab.mo
sed 's/ *$//' "$out.did" >build/115/evidence115.did
rm "$out.did"
node evidence115/compile.mjs pin
for f in evidence115.did manifest.json;do
 if test -e "evidence115/$f";then cmp "evidence115/$f" "build/115/$f";fi
done
