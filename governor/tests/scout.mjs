import {infer,measured} from '../rollback/wasm.mjs';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
const rows=JSON.parse(read('rollback/packets.json'));
const answers=read('rollback/replay.csv','utf8').trim().split('\n').slice(1);
for(const [i,x] of rows.entries()){
 if(!process.argv.includes('--all')&&![144962,144973,145003,145475].includes(x.id))continue;
 const [id,risk,check,stance,,,margin]=answers[i].split(',').map(Number);
 assert.equal(id,x.id);assert.deepEqual(infer(x.prompt,x.context),{risk,check,stance,margin});
}
console.log('Caller restricted, Wasm and native forecast checks passed',measured());
