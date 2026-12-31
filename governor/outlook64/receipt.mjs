import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {live,verify} from './api.mjs';
import {ledgerCSV,scenarios} from './export.mjs';
import {stamp} from './kernel.mjs';
import meta from './manifest.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const sha=file=>createHash('sha256').update(read('outlook64/'+file)).digest('hex');
assert.equal(sha('model.json'),meta.model);
const record=await verify(opening);
const files={'opening.csv':ledgerCSV([{index:0,...record}]),'scenarios.csv':scenarios(record.result.forecast[0])};
const mode=process.argv[2];
assert.ok([undefined,'export','live'].includes(mode));
mkdirSync('build/64',{recursive:true});
for(const [file,body] of Object.entries(files)){
 if(mode==='export')write('build/64/'+file,body);
 else assert.equal(read('outlook64/'+file,'utf8'),body);
}
console.log('IC opening verified',opening.id,stamp(record.issued),stamp(record.seen),record.result.forecast[0]);
if(mode==='live'){
 const recent=await live(opening.wire);
 assert.ok(recent.seen>=record.seen);
 assert.deepEqual(recent.projected,record.result);
 write('build/64/current.json',JSON.stringify(recent.receipt)+'\n');
 console.log('Current Training Lab projection matches all 56 integers',stamp(recent.seen));
}
