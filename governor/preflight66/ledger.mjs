import {collect as observe,evaluate as evaluate65,stringify} from '../impact65/watch.mjs';
import {connect,read,verify as verify9} from '../predict/api.mjs';
import {verify,live} from './api.mjs';
import {action,electionReader} from './election.mjs';
import {ensure,stamp,lanes,classify,hash} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import packages from './packages.json' with {type:'json'};
export {stringify};
const n=Number;
export function workloads(caps){
 const tests=packages.map(p=>{
  const counts=[p.methods,p.exports,p.nameBytes];
  return {name:p.name,counts,pass:counts.map((v,i)=>caps[i+3]===0?null:v<=caps[i+3])};
 });
 const flags=tests.flatMap(t=>t.pass);
 return {tests,passed:flags.filter(v=>v===true).length,conflicts:flags.filter(v=>v===false).length,
  unknown:flags.filter(v=>v===null).length};
}
export function health(status,now){
 if(!status)return 'Archived';
 if(Math.abs(status.clock-now)>120)return 'Stale';
 if(status.errors.some(Boolean)||status.last.some(t=>!t||Math.min(now,spec.finish)-t>1800))return 'Limited';
 if(status.pending||status.proofIssue)return 'Awaiting stamp';
 return now>=spec.finish?'Closed':'Checked';
}
export function match(rows,stages,items){
 const index=new Map(items.map(x=>[n(x.id),x]));
 const links=stages.map(r=>{
  const x=index.get(r.id);
  ensure(x&&n(x.filed)===r.input[0]&&r.next===x.requested.next&&r.old===x.requested.old,'stage binding');
  const timing=classify(rows,r.next,n(x.filed),n(x.decided));
  const comparable=r.old===spec.base;
  const available=comparable&&timing.before;
  return {id:r.id,filed:n(x.filed),revision:r.next,status:r.status,comparable,available,timing,
   source:r.source?!!r.source.warnings.length:null,incident:r.incident??null};
 });
 const mature=links.filter(r=>r.incident!==null),joint=mature.filter(r=>r.available&&r.source!==null);
 const errors=fn=>({hits:joint.filter(r=>fn(r)&&r.incident).length,misses:joint.filter(r=>!fn(r)&&r.incident).length,
  falseAlarms:joint.filter(r=>fn(r)&&!r.incident).length});
 const summary={eligible:links.length,early:links.filter(r=>r.timing.before).length,
  before:links.filter(r=>r.available).length,warnings:links.filter(r=>r.available&&r.timing.warning).length,
  matured:mature.length,uncovered:mature.filter(r=>!r.available).length,
  uncoveredReversals:mature.filter(r=>!r.available&&r.incident).length,
  paired:joint.length,incidents:new Set(joint.filter(r=>r.incident).map(r=>r.incident)).size,
  earlyErrors:errors(r=>r.timing.warning),filingErrors:errors(r=>r.source)};
 return {links,summary};
}
// Election coverage is a separate timing check. It never labels a reversal.
async function elections(){
 const {items,h}=await read(await connect());
 const eligible=items.filter(x=>!x.example&&x.action===action&&n(x.filed)>=spec.launch&&n(x.filed)<spec.finish);
 const reader=eligible.length?await electionReader():null;
 const out=[];
 for(const x of eligible){
  // The proposal's exact target is an additional NNS query, separate from its observer receipt.
  let revision=null;
  try{revision=await reader(n(x.id),n(x.filed))}catch{}
  out.push({x,revision});
 }
 return {clock:n(h.clock),items:out};
}
async function electionLinks(rows,data){
 const seen=new Set(),out=[];
 for(const {x,revision} of data.items){
  const id=n(x.id),filed=n(x.filed);
  ensure(Number.isSafeInteger(id)&&id>0&&!seen.has(id)&&!x.example&&x.action===action&&n(x.group)===2&&
   filed>=spec.launch&&filed<spec.finish&&filed<=data.clock,'election mismatch');
  seen.add(id);
  const proof=await verify9(x,false);
  if(!proof||proof>data.clock||!hash(revision)){out.push({id,filed,state:'Unverified'});continue}
  out.push({id,filed,revision,...classify(rows,revision,filed,n(x.decided))});
 }
 return out;
}
export async function evaluate(evidence){
 const {receipt,prior,elections:sample}=evidence;
 const [original,book,cohort]=await Promise.all([verify(opening),verify(receipt,{earlier:opening}),evaluate65(prior)]);
 ensure(original.seen<spec.launch&&book.seen>=original.seen&&Math.abs(book.seen-cohort.clock)<=180&&
  Math.abs(book.seen-sample.clock)<=180,'clock disagreement');
 const {links,summary}=match(book.rows,cohort.rows,prior.items);
 const tagged=await electionLinks(book.rows,sample);
 return {seen:book.seen,clock:cohort.clock,healthy:cohort.ok,skipped:cohort.skipped.length,
  rows:book.rows,links,summary,elections:tagged};
}
export async function collect(){
 const [book,prior,sample]=await Promise.all([live(opening),observe(),elections()]);
 const evidence={receipt:book.receipt,prior:prior.evidence,elections:sample};
 const result=await evaluate(evidence);
 return {evidence,result,status:book.status};
}
export function csv(rows){
 return ['index,origin,ref,revision,sha256,recorded_utc,certified_utc,probes,reference_conflicts,changes,known_separations,verdict',
  ...rows.map(r=>[r.index,lanes[r.lane],r.name,r.revision,r.digest,stamp(r.time),r.certified?stamp(r.certified):'',
   r.generated,r.failed,r.changes,r.witnesses,r.verdict].join(','))].join('\n')+'\n';
}
export function outcomes(result){
 return ['proposal,revision,filed_utc,certified_utc,timing,seconds_before_filing,reference_matches,early_warning,filing_warning,status,reversal',
  ...result.links.map(r=>[r.id,r.revision,stamp(r.filed),r.timing.certified?stamp(r.timing.certified):'',
   r.timing.state,r.timing.seconds??'',+r.comparable,r.available?+r.timing.warning:'',r.source===null?'':+r.source,r.status,r.incident??''].join(','))].join('\n')+'\n';
}
