import {bytes,digest} from '../economics/format.mjs';
import manifest from './manifest.json' with {type:'json'};
import questions from './cases.json' with {type:'json'};
import {names,families} from './models.mjs';
import {roster,liveGrouping} from './policy.mjs';
const requireOK=(ok,msg)=>{if(!ok)throw Error(msg)};
const encode=value=>new TextEncoder().encode(JSON.stringify(value));
export const hashPlan=plan=>digest(encode(plan));
const validKey=k=>typeof k==='string'&&/^[0-9a-f]{64}$/.test(k);
export function checkPlan(plan){
 const outside=plan.scope==='SSGI/guard39/candidate/v1';
 requireOK((outside||plan.scope==='SSGI/guard39/rehearsal/v1')&&validKey(plan.round),'Wrong exercise');
 requireOK(plan.module===manifest.wasm&&plan.bundle===manifest.pins,'Wrong release');
 requireOK(Array.isArray(plan.keys)&&plan.keys.length===7&&new Set(plan.keys).size===7&&Array.from(plan.keys).every(validKey),'Seven distinct keys required');
 if(outside){
   requireOK(roster(plan.groups)&&Array.isArray(plan.disclosures)&&plan.disclosures.length===7&&
     new Set(plan.disclosures).size===7&&Array.from(plan.disclosures).every(validKey),'Missing candidate evidence');
 }else requireOK(JSON.stringify(plan.groups)===JSON.stringify(liveGrouping),'Unverified change of control');
}
export function message(round,j,r,approve){
 return encode(['ssgi.guard39.review.v1',round,j,names[j],families[j],r.id,r.text,approve]);
}
export async function validateSeat(plan,seat,study){
 checkPlan(plan);
 const {index,round,ballots}=seat;
 requireOK(round===await hashPlan(plan),'Stale round');
 requireOK(Number.isInteger(index)&&index>=0&&index<7&&Array.isArray(ballots)&&ballots.length===questions.length,'Incomplete seat');
 const key=await crypto.subtle.importKey('raw',bytes(plan.keys[index]),{name:'Ed25519'},false,['verify']);
 await Promise.all(questions.map(async(q,i)=>{
   const [id,v,sig]=ballots[i];
   requireOK(id===q.id&&v===study.rows[i].votes[index],'Decision disagrees with replay');
   requireOK(typeof sig==='string'&&/^[0-9a-f]{128}$/.test(sig)&&
     await crypto.subtle.verify('Ed25519',key,bytes(sig),message(round,index,q,v)),'Invalid signature');
 }));
}
export async function verifyPanel(bundle,expected,study){
 const {plan,seats}=bundle;
 checkPlan(plan);
 requireOK(await hashPlan(plan)===expected,'Unexpected roster or challenge');
 requireOK(Array.isArray(seats)&&seats.length===7&&Array.from(seats).every((s,i)=>s?.index===i),'Duplicate, missing or reordered reviewer');
 await Promise.all(seats.map(s=>validateSeat(plan,s,study)));
 const candidate=plan.scope==='SSGI/guard39/candidate/v1';
 return {ballots:7*questions.length,keys:plan.keys.length,declared:new Set(plan.groups[0]).size,
   verifiedOperators:candidate?null:1,diverse:roster(plan.groups),binding:false};
}
