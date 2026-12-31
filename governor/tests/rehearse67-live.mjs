// Optional live exercise with public fixtures only. No votes or writes to the Lab.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {review} from '../rehearse67/run.mjs';
import {adviser} from '../forecast63/reviewer.mjs';
import {assess} from '../gen51/reviewer.mjs';
import spec from '../outlook64/model.json' with {type:'json'};
import {id} from '../outlook64/api.mjs';
import {readPublic} from '../outlook64/ledger.mjs';
const packets=JSON.parse(read('build/51/cases.json')),gold=JSON.parse(read('gen51/outputs.json'));
const reference=await adviser({archive:true});
let checked=0,replays=0,warnings=0,linked=0,conflicts=0;
const calls={};
for(let start=0;start<packets.length;start+=96){
 const group=packets.slice(start,start+96);
 const {output,active,forecast,outlook,impact,preflight,rehearsal}=await review(group);
 const answers=JSON.parse(read('build/51/forward-results.json'));
 assert.equal(active,false);assert.equal(rehearsal.active,false);assert.ok(rehearsal.records>=3);assert.equal(forecast.archive,false);
 assert.equal(outlook.active,false);assert.equal(impact.active,false);assert.equal(preflight.active,false);assert.ok(preflight.certified>=3);assert.equal(impact.permanentExit.length,4);
 if(outlook.targets){
  const rows=(await readPublic()).rows;
  const selected=rows.find(r=>spec.dates[r.index][0]===outlook.start);
  assert.equal(outlook.modelCanister,id);
  assert.equal(outlook.targets.length,7);
  assert.equal(outlook.targets[6].estimates['Gen 2 + history'],selected.result.forecast[0][6]);
 }
 assert.equal(output.length,group.length);
 for(let i=0;i<group.length;i++){
  assert.deepEqual(answers[i],gold[start+i]);
  const old=assess(group[i],gold[start+i]),row=output[i];
  assert.equal(row.originalCall,old.call);
  assert.equal(row.call,reference.attach(group[i],old).call);
  assert.ok(row.advisory);
  const c=row.consequences;
  assert.equal(row.rehearsal.active,false);
  if(row.rehearsal.scope==='Historical rehearsal'){
   assert.equal(row.rehearsal.advance,false);linked++;
   if(row.rehearsal.grade[0]===2)conflicts++;
  }
  assert.equal(row.preflight.active,false);
  if(row.preflight.state==='Historical replay'){
   assert.equal(row.preflight.tests.failed,c.impact.source.warnings.length);
   assert.equal(row.preflight.packages.tests.length,16);
  }
  assert.equal(c.active,false);
  if(c.scope==='Historical simulation'){
   assert.equal(row.preflight.state,"Historical replay");replays++;
   if(c.impact.source.warnings.length)warnings++;
  }

  calls[row.call]=(calls[row.call]??0)+1;checked++;
 }
 console.log(checked,forecast.ledger,outlook.status,outlook.start,calls);
}
assert.equal(checked,190);
console.log('Matched historical packets',replays,'warnings',warnings);
assert.ok(replays>=58&&warnings>=2);
console.log('Runtime evidence',linked,'rejections',conflicts);
assert.equal(linked,58);assert.equal(conflicts,2);
