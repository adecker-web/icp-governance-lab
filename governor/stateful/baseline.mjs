// Replay the published Phase 14 Wasm without modifying its model or inputs.
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {infer} from '../adaptive/wasm.mjs';
import {requests} from '../adaptive/plan.mjs';
import {hashes,MODEL} from '../adaptive/api.mjs';
import cases from './holdout.json' with {type:'json'};
assert.equal(createHash('sha256').update(readFileSync('build/composer.wasm')).digest('hex'),hashes[MODEL]);
const data=Object.fromEntries(cases.map(x=>[x.id,requests(x).map(args=>infer(...args))]));
const body=JSON.stringify(data)+'\n',f='stateful/baseline.json';
if(existsSync(f))assert.equal(body,readFileSync(f,'utf8'));
else writeFileSync(f,body);
console.log('Replayed',cases.length,'new inputs with frozen Phase 14 Wasm.');
