#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/112
# The Phase 111 forecaster imports Paths.mo, which reads the generated Phase 80 data.
node paths80/compile.mjs
node proof112/train.mjs
cmp build/112/lock.json proof112/lock.json
cmp build/112/evidence.json proof112/evidence.json
node proof112/compile.mjs
out=deploy/proof112/proof112
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" proof112/Lab.mo
sed 's/ *$//' "$out.did" >build/112/proof112.did
rm "$out.did"
node proof112/compile.mjs pin
for f in proof112.did manifest.json records.json;do
 if test -e "proof112/$f";then cmp "proof112/$f" "build/112/$f";fi
done
