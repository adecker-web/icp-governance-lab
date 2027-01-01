#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/70
node meaning70/register.mjs | cmp - meaning70/register.json
node meaning70/lessons.mjs | cmp - meaning70/lessons.json
node --input-type=module <<'JS'
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {model,serialize,training} from './meaning70/fit.mjs';
import book from './meaning70/register.json' with {type:'json'};
const sha=b=>createHash('sha256').update(b).digest('hex');
const sample=sha(read('meaning70/lessons.json')),register=sha(read('meaning70/register.json'));
const tag=sha(JSON.stringify([sample,register,model.words]));
assert.equal(training.length,96);assert.equal(model.words.length,24);
const triples=training.map(t=>'('+[model.words.indexOf(t.verb),t.ban,t.proceed].join(',')+')');
const docs=book.map(d=>'{'+Object.entries(d).map(([k,v])=>k+'='+JSON.stringify(v)).join(';')+'}');
write('build/70/Source.mo',`import M "../../meaning70/Meaning";module {
 public let tag="${tag}";
 public let count=${model.words.length};
 public let samples:[M.Sample]=[${triples.join(',\n')}];
 public let book:[M.Record]=[${docs.join(',\n')}];
}\n`);
write('build/70/pins.json',JSON.stringify({tag,sample,register,checkpoint:sha(serialize(tag,model.weights)),
  decoder:JSON.parse(read('gen51/manifest.json')).model}));
JS
out=deploy/meaning70/meaning
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" meaning70/Reader.mo
sed 's/ *$//' "$out.did" >build/70/meaning.did
rm "$out.did"
python3 - <<'PY'
from pathlib import Path
import json,hashlib
obj=json.loads(Path('build/70/pins.json').read_text())
obj['wasm']=hashlib.sha256(Path('deploy/meaning70/meaning.wasm').read_bytes()).hexdigest()
Path('build/70/manifest.json').write_text(json.dumps(obj,separators=(',',':'))+'\n')
print(obj)
PY
for f in manifest.json meaning.did; do if test -e "meaning70/$f";then cmp "meaning70/$f" "build/70/$f";fi;done
