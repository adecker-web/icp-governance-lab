import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {verify,id} from './api.mjs';
import {stamp} from './kernel.mjs';
import {collect,evaluate,exportCSV,stringify} from './watch.mjs';
import meta from './manifest.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const sha=p=>createHash('sha256').update(read(p)).digest('hex');
assert.equal(sha('impact65/model.json'),meta.model);
assert.equal(sha('impact65/Bounds.lean'),meta.audit.digest);
const record=await verify(opening);
console.log('Certified opening',id,stamp(record.issued),stamp(record.seen));
const [,,mode,file]=process.argv;
assert.ok([undefined,'live','verify'].includes(mode));
if(mode){
 const dir='build/65/';
 mkdirSync(dir,{recursive:true});
 let data;
 if(mode==='live'){
  const {result,evidence}=await collect();
  data={opening,evidence,result};
  write(dir+'current.json',stringify(data));
  write(dir+'forecasts.csv',exportCSV(result));
  data=JSON.parse(read(dir+'current.json'));
 }else data=JSON.parse(read(file));
 assert.deepEqual(data.opening,opening);
 const outcome=await evaluate(data.evidence);
 assert.deepEqual(data.result,outcome);
 console.log('As of',stamp(outcome.clock),'healthy',outcome.ok,'eligible',outcome.rows.length,
  'skipped',outcome.skipped.length,'scored',outcome.summary.n,'source service',outcome.sourceAvailable);
}
