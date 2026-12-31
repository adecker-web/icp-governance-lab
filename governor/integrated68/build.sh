#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/68
src=integrated68
output=deploy/integrated68/integrated
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$output.wasm" "$src/Integrated.mo"
sed 's/ *$//' "$output.did" >build/68/integrated.did
rm "$output.did"
python3 - <<'PY'
from pathlib import Path
from hashlib import sha256
import json
wasm=sha256(Path('deploy/integrated68/integrated.wasm').read_bytes()).hexdigest()
model=json.loads(Path('gen51/manifest.json').read_bytes())['model']
Path('build/68/manifest.json').write_text(json.dumps(dict(wasm=wasm,decoder=model),separators=(',',':'))+'\n')
print(wasm)
PY
for f in integrated.did manifest.json; do
  if test -e "$src/$f"; then cmp "build/68/$f" "$src/$f"; fi
done
