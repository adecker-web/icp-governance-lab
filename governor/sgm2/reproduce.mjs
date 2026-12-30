import {strict as assert} from 'node:assert';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {infer} from './wasm.mjs';
import {packet,enforce} from '../sgm/model.mjs';
import {report} from './archive.mjs';
import {hashes,MODEL} from './api.mjs';
assert.equal(createHash('sha256').update(file('build/inference2.wasm')).digest('hex'),hashes[MODEL]);
const r=await report(process.argv.slice(2));
for(const x of [...r.startup,...r.rows]){
 const {text,context}=packet(x.input);
 const y=infer(text,context),saved=x.b||x;
 assert.deepEqual(y,saved.output);
 assert.equal(enforce(x.input,y).call,saved.call);
}
console.log('Reproduced',r.startup.length,'lab checks and',r.rows.length,'published reviews.');
