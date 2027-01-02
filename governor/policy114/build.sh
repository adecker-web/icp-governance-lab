#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/114
for script in train eval compare snapshot compile;do node "policy114/$script.mjs";done
for p in fit evaluation comparison lock;do cmp "policy114/$p.json" "build/114/$p.json";done
out=deploy/policy114/policy114
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" policy114/Lab.mo
sed 's/ *$//' "$out.did" >build/114/policy114.did
rm "$out.did"
node policy114/compile.mjs pin
for f in policy114.did manifest.json;do
 if test -e "policy114/$f";then cmp "policy114/$f" "build/114/$f";fi
done
