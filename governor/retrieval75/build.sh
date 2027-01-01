#!/usr/bin/env bash
set -euo pipefail
node retrieval75/compile.mjs
out=deploy/retrieval75/retrieval
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" retrieval75/Learner.mo
sed 's/ *$//' "$out.did" >build/75/retrieval.did
rm "$out.did"
node retrieval75/compile.mjs pin
for f in retrieval.did manifest.json; do
 if test -e "retrieval75/$f"; then cmp "retrieval75/$f" "build/75/$f"; fi
done
