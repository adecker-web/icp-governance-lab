import assert from 'node:assert/strict';
import {audit} from '../grounded76/audit.mjs';
import safety from '../grounded76/safety.json' with {type:'json'};
import {cases} from '../equivalence74/cases.mjs';
import {route} from '../retrieval75/rank.mjs';
import {simulate} from './model.mjs';
import {save} from './io.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
const earlier=audit(),{live:previousLive,...local}=safety;
assert.deepEqual(earlier,local);
let preserved=0,checks=0;
const types=[[1,1,2],[3],[0,1,2,10000,1,3,1],[]];
for(let i=0;i<3**10;i++){
 const signals=Array.from({length:10},(_,k)=>Math.floor(i/3**k)%3);
 for(const prior of [false,true])for(const vector of types){
  const previous=route(signals,prior);
  const next=route(signals,prior||simulate(vector)[0]!==1);
  if(previous){assert.equal(next,previous);preserved++}
  else assert.equal(next,vector===types[0]?0:2);
  checks++;
 }
}
const lab=await live(opening.id);
const rows=cases.flatMap(({v})=>[false,true].flatMap(p=>types.map(vector=>[v,p,vector])));
for(let i=0;i<rows.length;i+=96)await lab.gate(rows.slice(i,i+96));
save('safety',{earlier,checks,preserved,live:rows.length});
console.log('Original checks replayed.',checks,'guard combinations,',preserved,'preserved stops,',rows.length,'live checks');
