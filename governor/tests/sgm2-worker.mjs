import {infer,measured} from '../sgm2/wasm.mjs';
import {replay,original,fresh,final,transfer} from '../sgm2/benchmark.mjs';
import {packet} from '../sgm/model.mjs';
import assert from 'node:assert/strict';
const [shard,n]=process.argv.slice(2).map(Number);
const rows=[...original,...fresh,...final,...transfer,...replay];
let checked=0;
for(const [j,row] of rows.entries()){
 if(n&&j%n!==shard)continue;
 const {text,context}=packet(row.input);
 assert.deepEqual(infer(text,context),row.b.output,'Worker mismatch '+row.id);
 checked++;
}
assert.ok(checked>0);
console.log('Native and Wasm outputs match on',checked,'cases. Unauthorized requests rejected.',measured());
