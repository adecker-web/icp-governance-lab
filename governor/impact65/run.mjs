// Attach independent evidence to the existing Gen 2 review. Do not feed a
// counterfactual, outcome or caller-supplied identity back into the decision path.
import {readFileSync as read} from 'node:fs';
import {review as previous} from '../outlook64/run.mjs';
import {collect} from './watch.mjs';
import {id} from './api.mjs';
import {analyze,inputs,ensure,presets,supply} from './kernel.mjs';
import {archived} from './checks.mjs';
import spec from './model.json' with {type:'json'};
export function attach(packet,prior,feed){
 const {start,target,before,after}=packet.facts;
 const row=feed.ok&&feed.rows.find(r=>String(r.id)===String(packet.id)&&r.status==='Open'&&
  r.old===packet.old&&r.next===packet.next&&r.input[2]===start&&r.input[3]===target);
 let scope='No matched rollout',impact=null;
 if(row){
  const {id,input,source,certified,forecast}=row;
  scope='Open proposal';
  impact={id,input,certified,forecast,source};
 }else{
  const r=spec.rows.find(r=>String(r[5])===String(packet.id)&&r[2]===start&&r[3]===target);
  if(r){
   const input=inputs(r),source=archived(input),[old,next]=spec.pairs[r[1]-1];
   if(source&&Array.isArray(before)&&Array.isArray(after)&&JSON.stringify(before.concat(after))===JSON.stringify(source.data)&&
     (packet.old===undefined||packet.old===old)&&(packet.next===undefined||packet.next===next)){
    scope='Historical simulation';
    impact={id:r[5],input,forecast:analyze(input),source};
   }
  }
 }
 return {...prior,consequences:{scope,impact,active:false}};
}
export async function review(rows){
 const [{result,query},base]=await Promise.all([collect(),previous(rows)]);
 ensure(base.active===false&&base.output.length===rows.length,'review count or authority changed');
 const output=base.output.map((answer,i)=>attach(rows[i],answer,result));
 const years=[1,5,10,20];
 const exit=await Promise.all(years.map(async y=>{
  const x=[y,...presets.base.slice(1)];
  await query(1,x);
  return {parameters:x,scenario:supply(x)};
 }));
 return {...base,mode:'Phase 65 advisory',output,impact:{active:false,lab:id,seen:result.seen,healthy:result.ok,
  scored:result.summary,permanentExit:exit}};
}
if(import.meta.main)console.log(JSON.stringify(await review(JSON.parse(read(0,'utf8')))));
