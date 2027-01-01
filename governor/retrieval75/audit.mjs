import assert from 'node:assert/strict';
import {route} from './rank.mjs';
import {replay} from '../equivalence74/replay.mjs';
import earlier from '../equivalence74/results.json' with {type:'json'};
import {cases} from '../equivalence74/cases.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import {save} from './io.mjs';
export function safety(){
 const report={vectors:0,withRequest:[0,0,0],withoutRequest:[0,0,0],malformed:0};
 for(let n=0;n<3**10;n++){
  const v=Array.from({length:10},(_,i)=>Math.floor(n/3**i)%3);
  const expected=v.includes(1)?1:v.includes(2)?2:0;
  assert.equal(route(v,false),expected);assert.equal(route(v,true),expected===1?1:2);
  report.withRequest[route(v,true)]++;report.withoutRequest[route(v,false)]++;
  report.vectors++;
 }
 for(const v of [[],[1],Array(9).fill(0),Array(11).fill(0),Array(10).fill(3),Array(10).fill(-1),Array(10),null]){
  for(const request of [true,false,undefined]){
   assert.notEqual(route(v,request),0);report.malformed++;
  }
 }
 const {stats}=replay();
 assert.deepEqual(stats,earlier);
 return {...report,prior:{cases:stats.complete,partial:stats.partial,unsafe:stats.unsafe,holds:stats.after[1],
  recovered:stats.recovered,challenges:stats.challengeCount}};
}
if(import.meta.main){
 const out=safety(),lab=await live(opening.id);
 const batch=cases.flatMap(r=>[[r.v,false],[r.v,true]]);
 for(let i=0;i<batch.length;i+=128)await lab.gate(batch.slice(i,i+128));
 save('safety',{...out,originalInputsOnLab:batch.length});
 console.log(out);
}
