#!/usr/bin/env bash
set -euo pipefail
node drafts82/compile.mjs
out=deploy/drafts82/drafts82
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" drafts82/DraftLab.mo
sed 's/ *$//' "$out.did" >build/82/drafts82.did
rm "$out.did"
node drafts82/compile.mjs pin
for f in drafts82.did manifest.json; do
 if test -e "drafts82/$f"; then cmp "drafts82/$f" "build/82/$f"; fi
done
