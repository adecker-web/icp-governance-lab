import {bytes,digest} from '../economics/format.mjs';
import {models,votes} from './models.mjs';
import {scenarios,tickets,drills,canary,unanimous,pattern,checkRequest,settle,ballot,fault} from './policy.mjs';
import manifest from './manifest.json' with {type:'json'};
import questions from './cases.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
export {manifest,questions,outputs};
export const size=864;
const need=(v,t)=>{if(!v)throw Error(t)};
const hash=x=>digest(new TextEncoder().encode(x));
export async function verifyInputs(){
 need(await hash(JSON.stringify({scenarios,tickets,drills,models})+'\n')===manifest.constants,'Changed simulation');
 for(const [file,rows] of [['cases',questions]]){
   need(await hash('[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')===manifest.files['guard39/'+file+'.json'],'Changed prompts');
 }
 need(await digest(bytes(Object.values(manifest.files).join('')+manifest.constants))===manifest.pins,'Changed release');
}
export const maskOf=v=>v.reduce((a,b,j)=>a+(b===1?1<<j:0),0);
export function evaluate(){
 need(questions.length===43&&outputs.length===43,'Wrong number of decisions');
 return questions.map(({id,text},i)=>{
   const [lm,tokens]=outputs[i],v=votes(text,lm);
   need(Number.isInteger(tokens)&&tokens>0&&tokens<224,'Bad token count');
   return {id,text,tokens,votes:v,mask:maskOf(v),...ballot(v)};
 });
}
export async function run(){
 await verifyInputs();
 const patterns=Array.from({length:2187},(_,k)=>ballot(pattern(k)));
 const packed=new Uint8Array(80172),view=new DataView(packed.buffer);
 const tests=scenarios.map(({state,request,groups,title},i)=>{
   const {issue,next}=settle(state,request,groups,unanimous);
   next.forEach((v,j)=>view.setUint32(i*40+j*4,v,true));
   let count=0;
   patterns.forEach(({passes},k)=>{
     const reason=issue||(passes?0:17);
     packed[1440+i*2187+k]=reason;
     if(!reason)count++;
   });
   return {title,issue,count,next};
 });
 return {tests,hash:await digest(packed),rows:evaluate(),packed};
}
export function record(study,done=36,n=43,events=[]){
 need((done===0||done===36)&&Number.isInteger(n)&&n>=0&&n<=43&&(!n||done===36),'Bad progress');
 const data=new Uint8Array(size),d=new DataView(data.buffer);
 data.set(bytes(manifest.pins));if(done)data.set(bytes(study.hash),32);
 d.setUint32(64,done,true);d.setUint32(68,n,true);
 study.rows.slice(0,n).forEach((r,i)=>{
   const a=72+8*i;
   data.set([r.mask,r.yes,r.support,Number(r.passes)],a);d.setUint32(a+4,r.tokens,true);
 });
 if(done)for(let i=0;i<8;i++){
   const e=events[i],a=416+i*56,x=canary(i);
   if(e){
     need(n===43&&fault(i,e.field)&&e.at>0n,'Invalid objection');
     d.setBigUint64(a,e.at,true);d.setUint32(a+8,e.field+1,true);d.setUint32(a+12,1,true);
   }
   (e?x.before:x.proposed).forEach((v,j)=>d.setUint32(a+16+j*4,v,true));
 }
 return data;
}
export function eventsIn(view){
 return Array.from({length:8},(_,i)=>{
   const a=416+56*i;
   if(!view.getUint32(a+12,true))return null;
   return {field:view.getUint32(a+8,true)-1,at:view.getBigUint64(a,true)};
 });
}
