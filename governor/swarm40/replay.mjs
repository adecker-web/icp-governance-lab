import {digest,bytes,hex} from '../economics/format.mjs';
import {votes as prior} from '../guard39/models.mjs';
import {ballot} from '../guard39/policy.mjs';
import {votes} from './models.mjs';
import {schedule,constants,mixed} from './evidence.mjs';
import questions from './cases.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
import marks from './marks.json' with {type:'json'};
export {manifest,questions,marks};
export const size=6224;
const need=(v,t)=>{if(!v)throw Error(t)};
const hash=s=>digest(new TextEncoder().encode(s));
export async function verifyInputs(){
 need(await hash(JSON.stringify(constants())+'\n')===manifest.constants,'Evidence changed');
 need(await hash('[\n'+questions.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')===manifest.files['swarm40/cases.json'],'Prompt changed');
 need(await digest(bytes(Object.values(manifest.files).join('')+manifest.constants))===manifest.pins,'Release changed');
}
export const mask=v=>v.reduce((n,x,k)=>n+(x<<k),0);
export const total=v=>v.reduce((n,x)=>n+x,0);
export async function run(){
 await verifyInputs();
 need(outputs.length===49&&questions.length===49&&marks.length===257,'Incomplete results');
 const rows=questions.map(({id,text},i)=>{
   const [old,lm,tokens,str]=outputs[i],bits=bytes(str);
   need(bits.length===32&&Number.isInteger(tokens)&&tokens>0&&tokens<224,'Bad inference');
   const before=prior(text,old),after=votes(text,lm),flag=+mixed(text);
   const agents=Array.from({length:256},(_,j)=>bits[j>>3]>>(j%8)&1),yes=total(agents);
   return {id,text,tokens,str,before,after,flag,agents,yes,decision:+(ballot(after).passes&&yes>128&&!flag)};
 });
 return {rows,agents:schedule.map((r,i)=>({...r,mark:marks[i+1],approvals:total(rows.map(x=>x.agents[i]))}))};
}
export function decode(b,study){
 need(b.byteLength===size&&hex(b.slice(0,32))===manifest.pins,'Bad worker header');
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const int=o=>d.getUint32(o,true),big=o=>d.getBigUint64(o,true);
 const [done,prefix,steps,ticks,pages,closed]=Array.from({length:6},(_,i)=>int(32+4*i));
 const [opened,mainEnd,contextBegin,secondEnd,at200,finish]=Array.from({length:6},(_,i)=>big(56+i*8));
 const cost=Array.from({length:8},(_,i)=>Number(big(104+8*i)));
 need(done<=49&&steps<=768&&closed<=1&&(!steps||done===49)&&ticks<=1600,'Invalid progress');
 need(!prefix||prefix===marks[0],'Prefix size mismatch');
 for(let i=0;i<49;i++){
   const r=study.rows[i],a=168+i*40;
   if(i>=done){need(!b.subarray(a,a+40).some(Boolean),'Premature ballot');continue}
   need(hex(b.subarray(a,a+32))===r.str&&d.getUint16(a+32,true)===r.tokens&&b[a+34]===mask(r.before)&&b[a+35]===mask(r.after)&&
   d.getUint16(a+36,true)===r.yes&&b[a+38]===r.flag&&b[a+39]===r.decision,'Vote mismatch '+r.id);
 }
 for(let i=0;i<256;i++){
   const a=2128+i*16,agent=study.agents[i],turns=Math.floor((steps+255-i)/256);
   const complete=turns===3;
   const approvals=done===49?agent.approvals:total(study.rows.slice(0,done).map(r=>r.agents[i]));
   need(big(a)===(complete?BigInt(agent.actual):0n)&&int(a+8)===(complete?agent.mark:0)&&
      d.getUint16(a+12,true)===approvals&&b[a+14]===turns&&b[a+15]===(complete?agent.flag:0),'Lane mismatch '+i);
 }
 need(Boolean(closed)===Boolean(finish),'Closure and finish time disagree');
 if(closed){
   need(done===49&&steps===768&&prefix===marks[0]&&pages>0&&cost.every(x=>Number.isSafeInteger(x)&&x>0),'Early close');
   need(opened<mainEnd&&mainEnd<contextBegin&&contextBegin<secondEnd&&secondEnd<at200&&at200<finish,'Invalid clock');
 }
 const seconds=(x,y)=>y?Number(y-x)/1e9:null;
 return {done,prefix,steps,ticks,pages,closed,openedMs:Number(opened/1000000n),finishMs:Number(finish/1000000n),cost,
  shared:seconds(opened,mainEnd),prefill:seconds(mainEnd,contextBegin),twoPasses:seconds(contextBegin,secondEnd),
  milestone:seconds(contextBegin,at200),branches:seconds(contextBegin,finish),elapsed:seconds(opened,finish)};
}
