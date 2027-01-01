#!/usr/bin/env bash
set -euo pipefail
node logic72/compile.mjs
out=deploy/logic72/logic
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" logic72/Interpreter.mo
sed 's/ *$//' "$out.did" >build/72/logic.did
rm "$out.did"
node logic72/compile.mjs pin
for f in logic.did model.json manifest.json; do
 if test -e "logic72/$f"; then cmp "logic72/$f" "build/72/$f"; fi
done
