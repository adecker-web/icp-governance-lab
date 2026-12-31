// The linked source evidence never becomes an input to the preceding reviewer.
import {readFileSync as read} from 'node:fs';
import {review as previous} from '../impact65/run.mjs';
import {id,live} from './api.mjs';
import {classify,unpackTests,ensure} from './kernel.mjs';
import {health,workloads} from './ledger.mjs';
import spec from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
export function attach(packet,prior,rows){
 const c=prior.consequences,a=c?.impact;
 let evidence={state:'No matching source',active:false};
 if(a&&c.scope==='Historical simulation'){
  const {before,after}=packet.facts;
  evidence={state:'Historical replay',active:false,tests:unpackTests(before,after),packages:workloads(after)};
 }
 if(a&&c.scope==='Open proposal'){
  const match=classify(rows,packet.next,a.input[0]);
  const r=rows.find(x=>x.index===match.index);
  const bound=r&&packet.old===spec.base&&r.caps.every((v,i)=>packet.facts.after?.[i]===v)&&
   spec.caps.every((v,i)=>packet.facts.before?.[i]===v);
  if(bound&&match.before)evidence={active:false,state:'Certified before filing',match,tests:r,packages:workloads(r.caps)};
 }
 return {...prior,preflight:evidence};
}
export async function review(rows){
 const [base,book]=await Promise.all([previous(rows),live(opening)]);
 ensure(!base.active&&rows.length===base.output.length,'reviewer changed');
 const status=health(book.status,book.seen);
 const output=base.output.map((p,i)=>attach(rows[i],p,status==='Checked'?book.rows:[]));
 return {...base,mode:'Phase 66 advisory',output,preflight:{lab:id,status,seen:book.seen,active:false,
  records:book.rows.length,certified:book.rows.filter(r=>r.certified).length}};
}
if(import.meta.main)console.log(JSON.stringify(await review(JSON.parse(read(0,'utf8')))));
