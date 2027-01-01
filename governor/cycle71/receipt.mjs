import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import features from './features.json' with {type:'json'};
import {states} from './rules.mjs';
import assert from 'node:assert/strict';
const mode=process.argv[2],opening=mode==='collect'?null:JSON.parse(read('cycle71/opening.json'));
if(opening)console.log('Verified certificate',opening.id,await verify(opening));
if(mode){
 assert.ok(['collect','live','audit'].includes(mode));
 const lab=await live(opening?.id??process.argv[3]);
 const training=await lab.rank(features.features);
 console.log('Matched all eight checkpoints and',training.length,'rankings at',lab.seen);
 const v=Array(10).fill(0);
 const absent=await lab.check(states.map(t=>({t,v,trace:[[(t+1)%6,2]]})));
 assert.ok(absent.every(r=>r.m===0&&r.call===2));
 if(mode==='collect')write('build/71/opening.json',JSON.stringify(lab.receipt)+'\n');
 if(mode==='audit'){
  const {unpackTrace}=await import('./experiment.mjs');
  const pred=JSON.parse(read('cycle71/predictions.json')).rows;
  const ranked=await lab.rank(pred.map(r=>r.x));
  assert.deepEqual(ranked,pred.map(r=>r.z));
  const batch=pred.flatMap(p=>p.runs.full.map((code,t)=>({t,v:p.v,...unpackTrace(code)})));
  for(let i=0;i<batch.length;i+=96){
   const rows=batch.slice(i,i+96),verified=await lab.check(rows);
   verified.forEach((r,k)=>assert.deepEqual([r.evidence,r.call],[rows[k].evidence,rows[k].call]));
  }
  console.log('Rechecked',batch.length,'individual technical and source gates.');
 }
}
