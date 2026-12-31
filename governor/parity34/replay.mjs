import {solve,rules,cases,products,f,annualBase,rates,buffer,usd} from './economy.mjs';
import {design} from '../revenue/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
import questions from './cases.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
export {manifest,outputs,questions};
export const size=392;
const check=(v,msg)=>{if(!v)throw Error(msg)};
export function encodeGrid(worlds){
 const data=new Uint8Array(232*12),d=new DataView(data.buffer);
 let at=0;
 function ints(...xs){
   for(const x of xs){
      check(Number.isInteger(x)&&Math.abs(x)<2147483648,'Bad grid field');
      d.setInt32(at,x,true);at+=4;
   }
 }
 check(worlds.length===12,'Wrong world count');
 for(const w of worlds){
   ints(w.funded,w.clears,w.cohort,w.mask);
   check(w.picks.length===6,'Wrong menu size');
   for(const p of w.picks){
     if(!p)ints(-1,0,0,0,0,0,0,0,0);
     else ints(p.k,p.n,p.cents,p.saved,p.g,p.liquid,p.former,p.first,p.exit);
   }
 }
 return data;
}
export async function verifyInputs(){
 const hash=t=>digest(new TextEncoder().encode(t));
 const {supply,locked,legacy,pending,spot:openingSpot,redemption:redeem,nonfee,fee}=f;
 const {price,margin,increment}=design;
 const {maxSavingCents:maxSaving,maxAdded}=rules;
 const constants={supply,locked,legacy,pending,openingSpot,redeem,nonfee,fee,price,margin,increment,usd,annualBase,buffer};
 const packed={constants,maxSaving,maxAdded,rates,offers:products.map(r=>r.slice(2)),worlds:cases.map(s=>s.slice(1))};
 check(await hash(JSON.stringify(packed)+'\n')===manifest.constants,'Changed study inputs');
 check(await hash('[\n'+questions.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')===manifest.files['parity34/cases.json'],'Changed questions');
 check(await digest(bytes(Object.values(manifest.files).join('')+manifest.constants))===manifest.pins,'Input mismatch');
}
export function guard(mask,intent,raw){
 return raw===intent&&(mask&(1<<raw))?raw:4;
}
export function decisions(worlds,predictions=outputs){
 check(predictions.length===40&&questions.length===40,'Incomplete study');
 return questions.map((q,i)=>{
   const [intent,raw,tokens]=predictions[i],mask=q.allow&worlds[q.world].mask;
   check([intent,raw,tokens].every(Number.isInteger)&&intent>=0&&intent<5&&raw>=0&&raw<5&&tokens>0&&tokens<224,'Bad output');
   return {...q,mask,intent,raw,tokens,guarded:guard(mask,intent,raw)};
 });
}
export async function run(){
 await verifyInputs();
 const worlds=solve(),hash=await digest(encodeGrid(worlds));
 return {worlds,hash,rows:decisions(worlds)};
}
export function record(study,done=12,n=40){
 check(Number.isInteger(n)&&n>=0&&n<=40&&Number.isInteger(done)&&done>=0&&done<=12&&(!n||done===12),'Invalid progress');
 const data=new Uint8Array(size),d=new DataView(data.buffer);
 data.set(bytes(manifest.pins));if(done===12)data.set(bytes(study.hash),32);
 d.setUint32(64,done,true);d.setUint32(68,n,true);
 study.rows.slice(0,n).forEach((r,i)=>{
   data.set([r.mask,r.intent,r.raw,r.guarded,r.tokens,0,r.world,1],72+i*8);
 });
 return data;
}
