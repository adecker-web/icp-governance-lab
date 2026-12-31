// Observable event times and follow-up come from public query snapshots. The
// earlier certificates bind inputs and timestamps, not later decisions or delivery.
import * as predictor from '../predict/api.mjs';
import * as rollback from '../rollback/api.mjs';
import {inspect,observation,CLOSE} from '../predict/score.mjs';
import {inspect as inspectSource} from '../rollback/score.mjs';
import {timing} from '../hybrid/core.mjs';
import {verify,live} from './api.mjs';
import {describe,coverage} from './checks.mjs';
import {ensure,analyze,pairId,week,score,stamp} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const n=Number;
const same=(a,b)=>a.old===b.old&&a.next===b.next&&n(a.bp)===n(b.bp);
const validId=k=>Number.isSafeInteger(n(k))&&n(k)>0;
export const stringify=value=>JSON.stringify(value,(_,v)=>typeof v==='bigint'?String(v):
 ArrayBuffer.isView(v)?Array.from(v,String):v)+'\n';
export function healthy(h,clock){
 const deadline=Math.min(n(h.clock),CLOSE);
 return Math.abs(clock-n(h.clock))<=120&&n(h.through)>0&&n(h.through)<=n(h.clock)&&
  n(h.lastScan)<=n(h.clock)&&deadline-n(h.lastScan)<=(deadline<spec.finish?60:600)&&
  deadline-n(h.through)<=(deadline<spec.finish?60:600)&&!h.backlog&&!n(h.gaps)&&!n(h.loss)&&
  !n(h.missed)&&!n(h.failedJobs)&&!h.issues.some(Boolean);
}
export function gate(x,cert,clock){
 if(x.example||!x.engine||n(x.filed)<spec.launch||n(x.filed)>=spec.finish)return 'Outside enrollment';
 if(n(x.group)!==3||x.signal!=='Compatible'||n(x.cohort)>=3||!n(x.roll))return 'No compatible forward step';
 if(!n(x.prior.changed)||n(x.prior.changed)>=n(x.filed))return 'Unknown starting state';
 if(cert>=spec.finish||cert>clock)return 'Late receipt';
 const status=timing(x,false,cert,clock+1);
 if(!['Verified','Awaiting decision'].includes(status))return status;
 return '';
}
export function projection(x){
 const a=x.prior.pair,b=x.requested;
 const start=a.old===b.old&&a.next===b.next?n(a.bp):0;
 return [n(x.filed),pairId(b),start,n(b.bp),n(x.cohort)];
}
export function settle(x,h,ok){
 const [decision,executed,failed,clock]=[x.decided,x.executed,x.failed,h.clock].map(n);
 const end=executed+week;
 if(!ok||decision>clock||n(x.status)<1||n(x.status)>5||
   (decision>0&&(decision<n(x.filed)||n(x.observedDecision)<decision||n(x.observedDecision)>clock))||
   (decision>0)!==(n(x.status)!==1)||(executed>0)!==(n(x.status)===4)||(failed>0)!==(n(x.status)===5))
  return {status:'Incomplete'};
 if(!decision)return {status:clock>=n(x.deadline)?'Overdue':'Open'};
 if(n(x.status)===2)return {status:'Rejected'};
 if(!executed&&!failed)return {status:'Awaiting execution'};
 const event=executed||failed;
 if(event<decision||n(x.resolvedAt)<event||n(x.resolvedAt)>clock||
    !h.alerts.some(a=>n(a.id)===n(x.id)&&same(a.pair,x.requested)&&a.failure===!!failed&&
     n(a.at)===event&&n(a.seen)>=event&&n(a.seen)<=clock))return {status:'Incomplete'};
 if(failed)return {status:'Execution failed'};
 if(n(h.through)<end||clock<end)return {status:'Following',end};
 const events=h.alerts.filter(a=>validId(a.id)&&n(a.at)>0&&n(a.at)<=n(a.seen)&&n(a.seen)<=clock&&
  Number.isInteger(n(a.pair.bp))&&n(a.pair.bp)>=0&&n(a.pair.bp)<=10000&&typeof a.failure==='boolean');
 if(events.length!==h.alerts.length||new Set(events.map(a=>n(a.id))).size!==events.length||
    h.uncertain.length)return {status:'Incomplete',end};
 const r=observation(x,h,7,events);
 return ['Reversed','No observed reversal'].includes(r.state)?
  {status:r.state,end,incident:n(r.ref||0)}:{status:'Incomplete',end};
}
export function match(x,s,t,clock){
 if(!s||s.example||!t||t>clock||t>=spec.finish||t>=n(x.deadline)||t>=n(s.deadline)||
   (n(x.decided)&&t>=n(x.decided))||n(s.id)!==n(x.id)||n(s.filed)!==n(x.filed)||
   !same(s.requested,x.requested)||n(s.issued)<n(x.filed)||t<n(s.score.at)||
   n(s.score.at)<n(s.seen)||n(s.seen)<n(s.issued))return null;
 if(inspectSource(s)==='unknown')return null;
 const data=[...s.previous.caps,...s.candidate.caps].map(n);
 return {data,warnings:describe(data),certified:t};
}
export async function evaluate(evidence){
 const {h,items,sources,receipt}=evidence;
 const [a,b]=await Promise.all([verify(opening),verify(receipt,{first:false,wire:opening.wire})]);
 ensure(b.seen>=a.seen&&a.seen<spec.launch&&h.model===predictor.MODEL&&h.fit===predictor.FIT&&
  n(h.finish)===spec.finish&&n(h.close)===CLOSE&&h.version==='0.9.0'&&
  n(h.clock)>0&&Math.abs(n(h.clock)-b.seen)<=120,'invalid study snapshot');
 const ok=healthy(h,b.seen),rows=[],skipped=[],clock=n(h.clock);
 ensure(new Set(sources.map(s=>n(s.id))).size===sources.length&&new Set(items.map(x=>n(x.id))).size===items.length,'duplicate proposal');
 const byId=new Map(sources.map(s=>[n(s.id),s]));
 for(const x of items){
  const id=n(x.id);
  ensure(validId(id)&&x.engine&&!x.example&&n(x.filed)<=clock,'unexpected item');
  inspect(x);
  const certified=await predictor.verify(x,false),reason=gate(x,certified,clock);
  if(reason){skipped.push({id,reason});continue}
  const input=projection(x),forecast=analyze(input),s=byId.get(id);
  const t=s?await rollback.verify(s):0;
  const stop=evidence.notices.some(z=>z.version===x.requested.next&&n(z.at)>0&&n(z.at)<=t);
  const source=s&&!stop?match(x,s,t,clock):null;
  rows.push({id,input,certified,deadline:n(x.deadline),executed:n(x.executed),old:x.requested.old,next:x.requested.next,
   forecast,source,...settle(x,h,ok)});
 }
 const resolved=rows.filter(r=>r.incident!==undefined);
 return {clock,seen:b.seen,ok,rows,skipped,sourceAvailable:evidence.sourceAvailable,
  summary:{...score(resolved),source:coverage(resolved)}};
}
export async function collect(){
 const [lab,p,s]=await Promise.all([live(opening.wire),predictor.connect().then(predictor.read),
  rollback.connect().then(rollback.read).catch(()=>null)]);
 const items=p.items.filter(x=>!x.example&&x.engine&&n(x.filed)>=spec.launch&&n(x.filed)<spec.finish);
 const ids=new Set(items.map(x=>n(x.id)));
 const sources=s?s.items.filter(x=>!x.example&&ids.has(n(x.id))):[];
 const {daily,budget,registry,...h}=p.h;
 const notices=s?s.h.notices.filter(z=>items.some(x=>x.requested.next===z.version)):[];
 const evidence={receipt:lab.receipt,h,items,sources,notices,sourceAvailable:!!s};
 const result=await evaluate(evidence);
 // Recheck the newest eligible case on the Lab. Older records also replay locally.
 const latest=result.rows[0];
 if(latest){
  await lab.query(0,latest.input);
  if(latest.source)await lab.query(2,latest.source.data);
 }
 return {result,evidence,query:lab.query};
}
export function exportCSV(result){
 return ['proposal,certified_utc,prior_bp,as_filed_bp,modified_bp,gen2_probability,history_probability,pooled_probability,source_flag,exposure_flag,risk_flag,status,incident',
  ...result.rows.map(r=>{
   const a=r.forecast;
   return [r.id,stamp(r.certified),a.unchanged.target,a.execute.target,a.amend?.target??'',a.execute.risk,
    a.execute.history,a.pooled,r.source?+!!r.source.warnings.length:'',+a.execute.exposureFlag,+a.execute.riskFlag,r.status,r.incident||''].join(',');
  })].join('\n')+'\n';
}
