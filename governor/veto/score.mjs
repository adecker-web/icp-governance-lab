import {collect as load18,cutoff as time18,evaluate as score18} from '../simulation/score.mjs';
import {START,END,SETTLE,WEEK} from '../trial/core.mjs';
import {connect,read,verify,digest,FIT,sources} from './api.mjs';
import {compare,decide,inputFor} from './model.mjs';
import {summarize} from './metrics.mjs';
const n=Number,id=x=>String(x.id),need=(ok,msg)=>{if(!ok)throw Error('Veto audit · '+msg)};
const same=(a,b)=>a.length===b.length&&a.every((v,k)=>String(v)===String(b[k]));
const natural=v=>Number.isSafeInteger(n(v))&&n(v)>=0;
const visible=(t,c)=>n(t)>0&&n(t)<c?n(t):0;
const equalInput=(a,b)=>a.control===b.control&&a.guard===b.guard&&a.chance===b.chance&&a.choice===b.choice&&same(a.votes,b.votes);
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load18()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time18(d.base));
export async function evaluate(d,cut=cutoff(d)){
 need(natural(cut)&&cut<=cutoff(d),'invalid cutoff');
 const prior=await score18(d.base,cut);
 let p11=d.base;
 for(let phase=18;phase>11;phase--)p11=p11.base;
 return match(d.obs,prior,{sim:d.base.obs,check:p11.obs,ev:p11.base.ev,p9:p11.base.p9},cut,verify);
}
// Recompute pre-decision branches from the earlier streams. Neither observer
// supplies NNS ballots to the policy. Delayed feeds never imply an adoption.
function reconstruct(x,raw,prior){
 const k=n(x.sourceIndex),f=raw.sim.items[k],r=prior.journal[k];
 const b=raw.check.items.find(y=>id(y)===id(x));
 need(r&&r.cert<=n(x.at)&&f&&n(f.seq)===k&&id(f)===id(x)&&n(f.at)===n(x.sourceAt)&&f.receipt.length&&
   f.old===x.old&&f.next===x.next&&n(f.input.start)===n(x.start)&&n(f.input.target)===n(x.target),'simulation mismatch');
 need(b&&!b.example&&!b.reason&&b.receipt.length&&b.requested.old===x.old&&b.requested.next===x.next&&
   n(b.requested.bp)===n(x.target)&&n(b.issued)<=n(x.at),'control mismatch');
 for(const v of [b,f])need(['filed','deadline','election'].every(key=>n(v[key])===n(x[key])),'wrong stage');
 const input={control:n(b.rules),chance:n(f.plan.chance),guard:f.input.guard,choice:n(f.plan.choice),votes:f.plan.votes.map(n)};
 const plan=decide(input);
 need(equalInput(input,{control:n(x.input.control),chance:n(x.input.chance),choice:n(x.input.choice),
   guard:x.input.guard,votes:x.input.votes})&&Object.keys(plan).every(key=>plan[key]===x.plan[key]),'unreproducible decision');
 return {input,plan};
}
// Match actual stake governance independently of the seven-day label.
// Require both public observers to agree, even on a rejected proposal.
export function settlement(r,ev,p9,cut){
 const pending={ballot:'Pending',decision:0,executed:0,failed:0};
 const a=ev.items.find(x=>id(x)===id(r)),b=p9.items.find(x=>id(x)===id(r));
 const cap=Math.min(cut,SETTLE);
 const boundary=Math.min(...[a?.decided,b?.decided,r.decision].map(t=>visible(t,cap)).filter(Boolean),END);
 const matched=[a,b].every(x=>x&&!x.example&&x.engine&&n(x.filed)===r.filed&&x.requested.next===r.version&&
   x.requested.old===r.old&&n(x.requested.bp)===r.bp&&x.early.length&&visible(x.issued,cap));
 const base={...pending,boundary,matched};
 if(!matched)return base;
 const d=visible(a.decided,cap),observed=visible(b.observedDecision,cap);
 if(!d||d!==visible(b.decided,cap)||!observed||observed<d||d<=r.filed||d!==r.decision)return base;
 if(![a,b].every(v=>[2,3,4,5].includes(n(v.status)))||(n(a.status)===2)!==(n(b.status)===2))return base;
 const rejected=n(a.status)===2;
 if(rejected){
   need(![a,b].some(v=>visible(v.executed,cap)||visible(v.failed,cap)),'execution on rejection');
   return {...base,ballot:'Rejected',decision:d};
 }
 const decision={...base,ballot:'Adopted',decision:d};
 const seen=visible(b.resolvedAt,cap);
 const e=visible(a.executed,cap),f=visible(a.failed,cap);
 if(!seen||e!==visible(b.executed,cap)||f!==visible(b.failed,cap)||(!e&&!f))return decision;
 need(!(e&&f)&&(e||f)>=d&&seen>=(e||f)&&[a,b].every(v=>n(v.status)===(e?4:5)),'execution mismatch');
 return {...decision,executed:e,failed:f};
}
export async function match(obs,prior,raw,cut,validator){
 const {h}=obs,opening=n(h.opened);
 need(h.fit===FIT&&same(h.sources,sources)&&n(h.finish)===END&&opening>=START&&opening<END&&opening<cut&&
   cut<=n(h.clock)+1&&n(h.count)===obs.items.length,'wrong observer or interval');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(n(h.gaps)||n(h.failedJobs)||n(h.skipped)||n(h.late))issues.push('Review Phase 19 coverage counters.');
 if(n(h.clock)<END&&n(h.lastScan)+180<n(h.clock))issues.push('Phase 19 scans delayed.');
 const journal=[],plans=new Map();
 let parent=[],last=0,source=0;
 for(const x of obs.items){
   if(n(x.at)>=cut)break;
   const i=journal.length,key=id(x);
   need(['seq','at','linked','filed','deadline','election','id','sourceIndex','sourceAt','start','target','instructions'].every(f=>natural(x[f])),'bad numeric field');
   const cert=await validator(x);
   need(cert>=n(x.at)&&n(x.at)>=opening&&n(x.opened)===opening&&n(x.seq)===i&&same(x.parent,parent)&&
     n(x.linked)>=last&&n(x.linked)<=n(x.at),'receipt or chain mismatch');
   if(cert>=cut)break;
   if(!i){
     need(!n(x.linked)&&!n(x.id)&&!n(x.sourceIndex)&&!n(x.input.control)&&!x.input.votes.length&&!x.plan.ai,'bad opening');
   }else{
     need(!plans.has(key)&&n(x.sourceIndex)>source&&n(x.election)>0&&n(x.election)<n(x.id)&&
       n(x.filed)>=opening&&n(x.filed)<=n(x.sourceAt)&&n(x.sourceAt)<=n(x.at)&&n(x.at)<Math.min(END,n(x.deadline))&&
       n(x.target)<=10000&&n(x.start)<n(x.target),'invalid or duplicate plan');
     plans.set(key,{...reconstruct(x,raw,prior),x,cert});
     source=n(x.sourceIndex);
   }
   journal.push({id:key,at:n(x.at),cert});parent=await digest(x);last=cert;
 }
 need(journal.length>0,'waiting for opening receipt');
 const rows=[];
 for(const r of prior.rows){
   if(r.filed<opening||r.filed>=Math.min(END,cut))continue;
   const f=plans.get(id(r)),x=f?.x,at=f?.cert||0;
   const {ballot,decision,executed,failed,boundary,matched}=settlement(r,raw.ev,raw.p9,cut);
   if(x)need(x.old===r.old&&x.next===r.version&&n(x.target)===r.bp&&n(x.filed)===r.filed,'stage changed');
   const complete=!!(x&&matched&&r.input&&r.simulation&&r.rules&&r.times.length===12&&r.prob.length===12&&
      r.prob.every(p=>p>0&&p<10000)&&r.times.every(t=>t>0&&t<=at)&&r.simulatedAt&&r.simulatedAt<=at);
   if(complete)need(equalInput(inputFor(r),f.input)&&r.input.start===n(x.start)&&r.election===n(x.election)&&
     f.input.guard===(r.prob[9]>r.prob[5]),'unmatched evidence');
   const eligible=!!(complete&&at<Math.min(n(x.deadline),boundary,r.until||END));
   const input=eligible?f.input:null,plan=eligible?f.plan:null,calls=compare(input,ballot);
   const ready=!!(eligible&&executed&&executed+WEEK<Math.min(SETTLE,cut)&&r.ready);
   const status=!x?'No decision receipt':!complete?'Incomplete evidence':!eligible?'Late evidence':
     !decision?'Pending confirmation':failed?'Execution failed':ballot==='Rejected'?'No rollout':
     ready?'Scored':!executed?'Pending execution':'Follow-up incomplete';
   rows.push({id:id(r),version:r.version,old:r.old,filed:r.filed,start:r.input?.start??null,target:r.bp,
     input,plan,calls,decision,executed,failed,at,wait:decision&&calls[2]==='Proceed'?decision-at:null,
     instructions:x?n(x.instructions):null,ready,eligible,example:false,y:ready?r.y:null,incident:ready?r.incident:null,status});
 }
 const unmatched=[...plans.keys()].filter(key=>!rows.some(x=>x.id===key));
 if(unmatched.length)issues.push('Waiting for earlier rollout records.');
 return {cut,opening,issues,rows,journal,unmatched,summary:summarize(rows)};
}
