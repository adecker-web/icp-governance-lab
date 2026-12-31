import {readFileSync as read} from 'node:fs';
import {review as previous} from '../preflight66/run.mjs';
import {live,id} from './api.mjs';
import {state} from './ledger.mjs';
import {ensure} from './kernel.mjs';
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
export function attach(packet,prior,book){
 const c=prior.consequences,a=c?.impact;
 const off={active:false,scope:'No matched runtime'};
 let result=off;
 if(a&&c.scope==='Historical simulation'&&prior.preflight?.state==='Historical replay'){
  const r=spec.summary.find(s=>s.stages.includes(Number(packet.id)));
  if(r&&(!packet.old||packet.old===r.base)&&(!packet.next||packet.next===r.next))
   result={...off,scope:'Historical rehearsal',trace:r.trace,grade:r.grade,advance:false};
 }
 if(a&&c.scope==='Open proposal'&&prior.preflight?.state==='Certified before filing'&&
   String(a.id)===String(packet.id)&&packet.old===spec.base&&book&&!book.status.pending&&!book.status.issue&&
   book.status.last>0&&book.seen-book.status.last<=1300){
  const r=book.rows.find(r=>r.next===packet.next&&r.base===packet.old&&state(r).verified);
  const source=prior.preflight.tests;
  if(r&&source.revision===r.next&&source.certified<=r.time&&r.certified<a.input[0])
   result={...off,scope:'Certified rehearsal',trace:r.trace,grade:r.grade,advance:true,certified:r.certified};
 }
 return {...prior,rehearsal:result};
}
export async function review(rows){
 const [base,b]=await Promise.all([previous(rows),live(opening).catch(()=>null)]);
 ensure(!base.active&&base.output.length===rows.length);
 return {...base,mode:'Phase 67 advisory',output:base.output.map((p,i)=>attach(rows[i],p,b)),
  rehearsal:{active:false,lab:id,seen:b?.seen??null,records:b?.rows.length??0}};
}
if(import.meta.main)console.log(JSON.stringify(await review(JSON.parse(read(0,'utf8')))));
