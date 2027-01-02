import assert from 'node:assert/strict';
import a from './activations.json' with {type:'json'};
import cases from '../paths80/cases.json' with {type:'json'};
import daily from '../outlook64/daily.json' with {type:'json'};
import split from '../outlook64/split.json' with {type:'json'};
import {run} from '../paths80/model.mjs';
import {head,margin} from './policy.mjs';
import {market} from './market.mjs';
export const burn=daily.map(([t,,,value],i)=>{
 assert.equal(t,daily[0][0]+i*86400);assert.equal(t,split[i][0]);
 assert.equal(BigInt(value),BigInt(split[i][1])+BigInt(split[i][2]));
 const b=Number(value);assert.ok(Number.isSafeInteger(b)&&(!i||b>=Number(daily[i-1][3])));return b;
});
export const at=i=>a.hidden.slice(2*i,2*i+2);
export const trainIDs=Array.from({length:a.trainPairs},(_,i)=>i);
export const testIDs=Array.from({length:a.lines.length/2-a.trainPairs},(_,i)=>i+a.trainPairs);
export function learn(){
 assert.equal(new Set(a.lines).size,168);
 assert.equal(trainIDs.length,60);assert.equal(testIDs.length,24);
 // Enforce a real apply/omit contrast for each lesson. Only the initial
 // packet is visible. The teacher supplies paired verbal descriptions.
 const lessons=trainIDs.map(i=>{
  const {id,packet}=cases[i],pair=run(packet.slice(0,4));
  assert.equal(pair[0][0],1);assert.equal(pair[1][0],0);
  assert.notDeepEqual(pair[0].slice(6),pair[1].slice(6));
  return [i,id,pair[1][0],pair[0][0]];
 });
 const chosen=trainIDs.slice(0,6),rounds=[];
 // The challenger alternates between misleading claims and clean controls.
 // A false clearance costs four times an unnecessary hold. Break ties
 // by the weakest signed margin, then by the fixed training index.
 for(let k=0;k<6;k++){
  const m=head(chosen.map(at));
  const rank=trainIDs.filter(i=>!chosen.includes(i)).map(i=>{
   const [u,v]=at(i).map(h=>margin(m,h));
   const penalty=4*Number(u>=0)+Number(v<0);
   return {i,penalty,slack:Math.min(-u,v)};
  }).sort((a,b)=>b.penalty-a.penalty||a.slack-b.slack||a.i-b.i);
  const batch=rank.slice(0,4);
  rounds.push(batch);chosen.push(...batch.map(r=>r.i));
 }
 const selected=chosen.map(i=>lessons[i]);
 return {selected,rounds,head:head(chosen.map(at)),market:market(burn)};
}
