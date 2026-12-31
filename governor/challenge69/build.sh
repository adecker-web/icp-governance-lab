#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/69
python3 - <<'PY'
from pathlib import Path
from base64 import b64decode
import json
d=json.loads(Path('challenge69/features.json').read_text())
items=[f'({y},"'+''.join('\\%02x'%i for i in b64decode(s,validate=True))+'")' for y,s in d['pairs']]
Path('build/69/Features.mo').write_text('module { public let tag="'+d['lessons']+'";public let pairs:[(Nat,Blob)]=[\n'+',\n'.join(items)+'\n]}\n')
PY
out=deploy/challenge69/challenge
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" challenge69/Challenger.mo
sed 's/ *$//' "$out.did" >build/69/challenge.did
rm "$out.did"
node --input-type=module <<'JS'
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {weights,serialize} from './challenge69/kernel.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hashes={wasm:sha(read('deploy/challenge69/challenge.wasm')),checkpoint:sha(serialize(weights)),
 samples:sha(read('challenge69/features.json')),decoder:JSON.parse(read('gen51/manifest.json')).model};
write('build/69/manifest.json',JSON.stringify(hashes)+'\n');
console.log(hashes);
JS
for f in manifest.json challenge.did;do if test -e "challenge69/$f";then cmp "challenge69/$f" "build/69/$f";fi;done
