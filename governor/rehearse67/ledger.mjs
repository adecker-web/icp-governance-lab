import {collect as collect66,evaluate as evaluate66,health as health66,stringify} from '../preflight66/ledger.mjs';
import {stamp} from '../preflight66/kernel.mjs';
import {ensure,labels,assess} from './kernel.mjs';
import {verify,live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
export {stringify};
export function state(row){
 const [code]=row.grade;
 return {verified:!!row.certified&&code!==0,warning:code===2||code===3,verdict:labels[code]};
}
export function timing(rows,revision,filed){
 const row=rows.find(r=>r.next===revision);
 if(!row||!state(row).verified)return {before:false,status:'Uncovered'};
 const d=filed-row.certified;
 return {before:d>0,status:d>0?'Before filing':'Too late',seconds:d,certified:row.certified,
  warning:state(row).warning};
}
export function link(rows,prior){
 const records=rows.map(r=>{
  const source=prior.rows.filter(s=>s.revision===r.next&&s.certified&&s.certified<=r.time)
    .sort((a,b)=>a.certified-b.certified)[0];
  ensure(source&&r.base===spec.base&&r.grade.join()===assess(r.facts).join(),'Missing exact source evidence');
  return {...r,...state(r),lane:source.lane,name:source.name,sourceAt:source.certified,sourceFlag:!!source.failed};
 });
 const missing=[...new Set(prior.rows.filter(r=>r.revision!==spec.base&&
   !records.some(t=>t.next===r.revision&&t.verified)).map(r=>r.revision))];
 const elections=prior.elections.map(x=>({id:x.id,revision:x.revision??null,
  ...timing(records,x.revision,x.filed)}));
 const links=prior.links.map(x=>{
  const record=timing(records,x.revision,x.filed),paired=x.comparable&&record.before;
  return {id:x.id,revision:x.revision,filed:x.filed,status:x.status,incident:x.incident,record,paired,
   reason:!x.comparable?'Different base':record.status,source:x.available?x.timing.warning:null};
 });
 const completed=links.filter(x=>x.incident!==null);
 const joint=completed.filter(x=>x.paired&&x.source!==null);
 const errors=fn=>({hits:joint.filter(r=>fn(r)&&r.incident).length,misses:joint.filter(r=>!fn(r)&&r.incident).length,
  falseAlarms:joint.filter(r=>fn(r)&&!r.incident).length});
 const score={eligible:links.length,early:links.filter(r=>r.paired).length,
  warnings:links.filter(r=>r.paired&&r.record.warning).length,
  earlyElections:elections.filter(e=>e.before).length,mature:completed.length,
  uncovered:completed.filter(x=>!x.paired).length,missedReversals:completed.filter(x=>!x.paired&&x.incident).length,
  paired:joint.length,incidents:new Set(joint.map(x=>x.incident).filter(Boolean)).size,
  runtime:errors(r=>r.record.warning),source:errors(r=>r.source)};
 return {records,missing,links,elections,score};
}
export async function evaluate(evidence){
 const [book,prior]=await Promise.all([verify(evidence.receipt,{earlier:opening}),evaluate66(evidence.source)]);
 ensure(Math.abs(book.seen-prior.seen)<=180,'Clock mismatch');
 return {seen:book.seen,healthy:prior.healthy,excluded:prior.skipped,...link(book.rows,prior)};
}
export async function collect(){
 const [book,source]=await Promise.all([live(opening),collect66()]);
 const evidence={receipt:book.receipt,source:source.evidence};
 const result={seen:book.seen,healthy:source.result.healthy,excluded:source.result.skipped,...link(book.rows,source.result)};
 ensure(Math.abs(book.seen-source.result.seen)<=180,'Clock mismatch');
 const status={...book.status,upstream:health66(source.status,source.result.seen)};
 return {evidence,result,status,simulate:book.simulate};
}
export function health(status,result){
 if(!status)return 'Archived';
 const closed=result.seen>spec.finish+3600;
 if(!result.healthy||!['Checked','Closed'].includes(status.upstream)||status.pending||status.issue||
  !status.last||(!closed&&result.seen-status.last>1300))return 'Incomplete';
 return closed?'Closed':'Checked';
}
export function csv(result){
 return ['revision,base,source_utc,test_record_utc,certified_utc,run_digest,verdict,source_conflict,latest_state,checkpoint,replay',
  ...result.records.map(r=>[r.next,r.base,stamp(r.sourceAt),stamp(r.time),r.certified?stamp(r.certified):'',
   r.trace,r.verdict,+r.sourceFlag,...r.grade.slice(4)].join(','))].join('\n')+'\n';
}
export function rollouts(result){
 return ['proposal,revision,filed_utc,coverage,lead_seconds,warning,source_warning,status,reversal',
  ...result.links.map(l=>[l.id,l.revision,stamp(l.filed),l.reason,l.record.seconds??'',l.paired?+l.record.warning:'',
   l.source===null?'':+l.source,l.status,l.incident??''].join(','))].join('\n')+'\n';
}
