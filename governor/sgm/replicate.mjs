// Re-run the actual model locally for each certified startup and forward review.
// No public model writes, wallet, external LLM or private service are required.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {collect,evaluate} from './score.mjs';
import {unpack,audit} from './archive.mjs';
import {infer} from './wasm.mjs';
import {MODEL,hashes} from './api.mjs';
import {packet,enforce} from './model.mjs';
const archived=process.argv.includes('--offline');
const record=archived?JSON.parse(readFileSync('sgm/reports/opening.json','utf8')):null;
const data=archived?unpack(record):await collect();
assert.equal(createHash('sha256').update(readFileSync('build/inference.wasm')).digest('hex'),hashes[MODEL]);
const report=archived?await audit(record):await evaluate(data);
const cases=[...report.samples,...report.rows.filter(r=>r.cert)];
for(const x of cases){
 const {text,context}=packet(x.input);
 const output=infer(text,context);
 assert.deepEqual(output,x.output,'Mismatch at journal entry '+x.seq);
 assert.equal(enforce(x.input,output).call,x.call);
 console.log(x.seq,x.example===false?'Proposal':'Startup case',x.id,x.call);
}
console.log('Matched',cases.length,'certified model outputs, including',report.summary.records,'live recommendations.');
