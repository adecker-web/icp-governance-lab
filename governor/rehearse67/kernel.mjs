// Browser and offline verifier. Fingerprints address exact ordered data.
import {digest} from '../economics/format.mjs';
import {requests,compute} from '../impact65/api.mjs';
import fixtures from './fixtures.json' with {type:'json'};
import pins from './pins.json' with {type:'json'};
import outputs from '../gen51/outputs.json' with {type:'json'};
import ref from '../preflight66/model.json' with {type:'json'};
import {hash,ensure} from '../preflight66/kernel.mjs';
export {ensure};
export const sum=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
export const canonical=x=>JSON.stringify(x)+'\n';
export const sha=x=>digest(new TextEncoder().encode(x));
export const labels=['Unverified','No regression observed','New export rejection','Behavior mismatch','Existing restriction','Restriction cleared'];
export const bytes=new Uint8Array(outputs.flatMap(r=>r.output));
const first=128*7;
export async function expected(){
 const different=bytes.slice();different[first]^=1;
 const missing=new Uint8Array([...bytes.slice(0,first),...bytes.slice(first+7)]);
 const keys=await Promise.all([bytes.slice(0,first),bytes,missing,different].map(async b=>[b.length/7,await digest(b)]));
 return {keys,model:await sha(JSON.stringify(requests.map(a=>compute(...a)))),fixtures:await sha(JSON.stringify(fixtures))};
}
// The simulator always works on a copy, in the original public file order.
export function recover(cut,total,redo,mode){
 ensure([cut,total,redo,mode].every(Number.isSafeInteger)&&cut>=0&&cut<=total&&total<=190&&redo>=0&&
  redo<=total-cut&&mode>=0&&mode<3,'Invalid recovery window');
 const result=bytes.slice(0,(cut+redo)*7);
 if(mode===1&&redo)result[7*cut]^=1;
 const end=result.length-(mode===2&&redo?7:0);
 let n=0;
 while(n<end&&bytes[n]===result[n])n++;
 return [end/7,total-end/7,Math.floor(n/7),+(n===total*7)];
}
// One repeated-run flag, two negative controls together, then 17 results per runtime.
// Each arm has one model and two branches of eight checks each.
export function assess(v){
 ensure(Array.isArray(v)&&v.length===36&&v.every(n=>n===0||n===1),'Invalid results');
 const correct=k=>v[k]&&v.slice(k+2,k+9).every(Boolean)&&v.slice(k+10,k+17).every(Boolean);
 let code=0;
 if(v[0]&&v[1]&&correct(2)&&v[3]){
  if(!correct(19)||!v[20])code=3;
  else if(v[11])code=v[28]?1:2;
  else code=v[28]?5:4;
 }
 const both=i=>+([3,11,20,28].every(k=>v[k+i]));
 return [code,+!!correct(2),+!!correct(19),v[2]*v[19],both(5),both(6),both(7)];
}
export async function describe(r,known=undefined,initial=false){
 const oracle=known??await expected();
 ensure(hash(r.base)&&hash(r.next)&&r.base!==r.next&&pins[r.base]===r.control&&sum(r.control)&&sum(r.candidate));
 ensure(!pins[r.next]||pins[r.next]===r.candidate,'Different PocketIC binary');
 ensure(r.fixtures===oracle.fixtures&&r.runs?.length===2&&Array.isArray(r.seen)&&r.seen.length<=100);
 const {keys}=oracle;
 const seen=r.seen.map(([n,h])=>{
  ensure(Number.isInteger(n)&&n>=0&&n<=190&&sum(h),'Invalid observations');
  return keys.findIndex(([m,s])=>m===n&&s===h);
 });
 const at=i=>{ensure(Number.isInteger(i)&&i>=0&&i<seen.length,'Missing journal data');return seen[i]};
 function branch(b){
  ensure(b.length===(initial?10:15));
  const [load,change,version,kept,count,full,returned,backup,ack,replay,committed,copied,immediate,later,stored]=b;
  if(!initial){
   at(immediate);at(later);
   ensure([0,1].includes(copied)&&[0,1].includes(stored));
  }
  ensure(['installed','export limit'].includes(change)&&[1,2].includes(version)&&
    [count,ack].every(n=>Number.isInteger(n)&&n>=0&&n<=190));
  const ok=change==='installed';
  return [+ok,+(version===(ok?2:1)),+(at(load)===0),+(at(kept)===0),
   +(at(full)===1&&count===190),+(at(returned)===1&&(initial||copied===1)),+(at(backup)===0&&(initial||at(committed)===1)),+(at(replay)===1&&ack===190)];
 }
 function arm(a){
  ensure(a.length===3&&sum(a[0]));
  return [+(a[0]===oracle.model),...branch(a[1]),...branch(a[2])];
 }
 const results=r.runs.map(a=>{
  ensure(a.length===3&&a[2].length===2);
  const [control,candidate,[missing,changed]]=a;
  const ok=at(missing)===2&&at(changed)===3;
  return [+ok,...arm(control),...arm(candidate)];
 });
 const facts=[+(JSON.stringify(r.runs[0])===JSON.stringify(r.runs[1])),...results[0]];
 const grade=assess(facts);
 const trace=await sha(canonical(r));
 return {base:r.base,next:r.next,pin:r.candidate,trace,facts,grade};
}
export function encode(r){
 ensure(r.base===ref.base&&r.base!==r.next&&hash(r.next)&&sum(r.pin)&&sum(r.trace)&&
   (!pins[r.next]||pins[r.next]===r.pin));
 return [r.next,r.pin,r.trace,r.facts.join(''),assess(r.facts).join('')].join(' ');
}
export function decode(line){
 const [next,pin,trace,bits]=line.split(' '),facts=Array.from(bits,Number),grade=assess(facts);
 const r={base:ref.base,next,pin,trace,facts,grade};
 ensure(encode(r)===line,'Invalid runtime record');
 return r;
}
