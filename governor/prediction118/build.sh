#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/118
node prediction118/compile.mjs
out=deploy/prediction118/prediction118
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" prediction118/Lab.mo
sed 's/ *$//' "$out.did" >build/118/prediction118.did
rm "$out.did"
node prediction118/compile.mjs pin
for f in prediction118.did manifest.json;do
 if test -e "prediction118/$f";then cmp "prediction118/$f" "build/118/$f";fi
done
