#!/usr/bin/env bash
set -euo pipefail
mkdir -p build/71
node cycle71/discover.mjs
cmp cycle71/Discovered.lean build/71/Discovered.lean
cmp cycle71/bound.json build/71/bound.json
lean cycle71/Discovered.lean
node cycle71/evolve.mjs
cmp cycle71/lineage.json build/71/lineage.json
cmp cycle71/weights.json build/71/weights.json
node --input-type=module <<'JS'
import {writeFileSync as write,readFileSync as read} from 'node:fs';
import {sha,get} from './cycle71/encoder.mjs';
import assert from 'node:assert/strict';
import {table} from './cycle71/rules.mjs';
const data=get('cycle71/features.json'),report=get('cycle71/lineage.json'),weights=get('cycle71/weights.json');
const training=data.samples.flatMap((s,i)=>s.train?['('+s.h+',"'+data.features[i]+'")']:[]);
assert.equal(training.length,96);
assert.deepEqual(table,get('cycle71/bound.json').table);
const tag=sha(read('cycle71/lineage.json'));
const state='SSGI71 '+tag+'\n'+[...weights.forced,...weights.control].map(w=>w.join(',')+'\n').join('');
write('build/71/expected.txt',state);
write('build/71/Data.mo',`import B "../../cycle71/Bandit";module {
 public let tag="${tag}";
 public let selected=${report.winner.round-1};
 public let training:[B.Sample]=[${training.join(',\n')}];
 public let truth:[B.V]=${JSON.stringify(table)};
}\n`);
write('build/71/pins.json',JSON.stringify({tag,checkpoint:sha(state),decoder:get('gen51/manifest.json').model}));
JS
out=deploy/cycle71/cycle
moc --package core "$CORE" --package sha2 build/7/sha2.tar.gz-dir/src --idl --public-metadata candid:service --release -o "$out.wasm" cycle71/Learner.mo
sed 's/ *$//' "$out.did" >build/71/cycle.did
rm "$out.did"
node --input-type=module <<'JS'
import {writeFileSync as write,readFileSync as read} from 'node:fs';
import {sha,get} from './cycle71/encoder.mjs';
write('build/71/manifest.json',JSON.stringify({...get('build/71/pins.json'),wasm:sha(read('deploy/cycle71/cycle.wasm'))})+'\n');
JS
for f in manifest.json cycle.did; do if test -e "cycle71/$f";then cmp "cycle71/$f" "build/71/$f";fi;done
