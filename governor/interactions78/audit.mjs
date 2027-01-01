import assert from 'node:assert/strict';
import {audit} from '../grounded76/audit.mjs';
import last from '../transitions77/safety.json' with {type:'json'};
import {cases} from '../equivalence74/cases.mjs';
import {route} from '../retrieval75/rank.mjs';
import {guarded,analyze} from './schedule.mjs';
import {synthetic} from './fixtures.mjs';
import {save} from './io.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import {pack} from './packets.mjs';
import archive from '../transitions77/requests.json' with {type:'json'};
import prestate from '../transitions77/prestate.json' with {type:'json'};
import outcomes from '../transitions77/after.json' with {type:'json'};
const prior=audit();assert.deepEqual(prior,last.earlier);
const types=[[[1],[1,2]],synthetic[0].bundle,synthetic[1].bundle,[]];
let checks=0,preserved=0,newDeferrals=0;
for(let i=0;i<3**10;i++){
 const signals=Array.from({length:10},(_,j)=>Math.floor(i/3**j)%3);
 for(const earlier of [false,true])for(const external of [false,true])for(const b of types){
  const old=route(signals,earlier),now=route(signals,guarded(b,earlier,external));
  if(old){assert.equal(old,now);preserved++}
  else{assert.equal(now,external||b!==types[0]?2:0);newDeferrals+=Number(now===2)}
  checks++;
 }
}
const lab=await live(opening.id);
const probes=cases.flatMap(({v})=>[false,true].flatMap(p=>[false,true].flatMap(e=>types.map(b=>[v,p,e,b]))));
for(let i=0;i<probes.length;i+=108)await lab.gate(probes.slice(i,i+108));
const known=archive.filter(r=>r.id>=145273&&r.id<=145275);
const before=new Map(prestate),stages=[];
for(let i=0;i<known.length;i++){
 const r=known[i],value=before.get(r.id).value;
 assert.deepEqual(value,before.get(145273).value);
 const {bundle,decode}=pack(value,known.slice(0,i+1));
 const [liveRows]=await lab.explore([bundle]);
 const result=analyze(bundle,liveRows),near=outcomes.find(z=>z.id===r.id).near;
 assert.equal(near.length,1);assert.deepEqual(decode(result.ordered),near[0].write.value);
 stages.push({id:r.id,bundle,isolated:result.alone.length,ordered:result.ordered.length,matched:true,possible:result.focal});
}
save('safety',{checks,preserved,newDeferrals,live:probes.length,prior,stages});
console.log(checks,preserved,newDeferrals,probes.length,stages.map(r=>r.ordered));
