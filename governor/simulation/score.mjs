import {collect as load17,cutoff as time17,evaluate as score17} from '../learning/score.mjs';
import {START,END} from '../trial/core.mjs';
import {connect,read,verify,digest,FIT,sources} from './api.mjs';
import {startShare,decide,agrees} from './model.mjs';
import {summarize} from './metrics.mjs';
const n=Number,need=(ok,msg)=>{if(!ok)throw Error('Simulation audit · '+msg)};
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>String(x)===String(b[i]));
const integer=v=>Number.isSafeInteger(n(v))&&n(v)>=0;
const id=x=>String(x.id);
const pair=x=>({old:x.old,next:x.next,bp:n(x.bp)});
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load17()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time17(d.base));
export async function evaluate(d,cut=cutoff(d)){
 need(integer(cut)&&cut<=cutoff(d),'invalid reporting time');
 const prior=await score17(d.base,cut);
 const p11=d.base.base.base.base.base.base.base;
 return match(d.obs,prior,{learner:d.base.obs,rollback:p11.obs,ev:p11.base.ev},cut,verify);
}
// Reconstruct the inputs from the other signed streams. A later completion,
// outcome label or replay cannot supply a missing decision.
function reconstruct(x,raw,prior){
 const idx=n(x.sourceIndex),k=raw.learner.items[idx],record=prior.journal[idx];
 const d=raw.ev.items.find(z=>id(z)===id(x)),e=raw.rollback.items.find(z=>id(z)===id(x));
 need(record&&record.kind===1&&record.cert<=n(x.at)&&k&&n(k.seq)===idx&&n(k.kind)===1&&k.receipt.length&&
   n(k.at)===n(x.sourceAt)&&n(x.sourceAt)>=n(x.filed)&&n(k.election)===n(x.election),'missing learner forecast');
 for(const row of [k,d,e]){
   const p=row?.requested||row?.pair;
   need(p&&!row.example&&id(row)===id(x)&&n(row.filed)===n(x.filed)&&n(row.deadline)===n(x.deadline)&&
     p.old===x.old&&p.next===x.next&&n(p.bp)===n(x.input.target),'source stage mismatch');
 }
 need(d.engine&&d.early.length&&d.slow.length&&e.receipt.length&&e.reason===''&&n(e.election)===n(x.election)&&
   String(x.registry)===String(d.prior.version)&&n(x.registry)>0&&n(x.readAt)===n(d.prior.read)&&
   n(x.readAt)>=n(x.filed)&&n(d.issued)>=n(x.readAt)&&n(d.issued)<=n(x.readAt)+30&&
   n(d.issued)<=n(x.at)&&n(e.issued)<=n(x.at),'missing or late evidence');
 const start=startShare(pair(d.prior.pair),pair(k.pair));
 const input={start,target:n(k.pair.bp),risks:[n(d.combinedReverse),n(e.chance),n(k.chance)],guard:n(k.base)>n(k.prior)};
 need(start===n(x.input.start)&&same(input.risks,x.input.risks)&&input.guard===x.input.guard,'wrong simulation inputs');
 const simulation=decide(input);
 need(agrees(simulation,x.plan),'simulation does not reproduce');
 return {input,simulation};
}
export async function match(obs,prior,raw,cut,validator){
 const {h}=obs,opening=n(h.opened);
 need(h.fit===FIT&&same(h.sources,sources)&&n(h.finish)===END&&opening>=START&&opening<END&&opening<cut&&
   cut<=n(h.clock)+1&&n(h.count)===obs.items.length,'wrong simulator or interval');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(n(h.gaps)||n(h.failedJobs))issues.push('Review the simulator coverage counters.');
 if(n(h.clock)<END&&n(h.lastScan)+180<n(h.clock))issues.push('Delayed simulation scan.');
 const journal=[],plans=new Map();
 let parent=[],last=0,lastSource=0;
 for(const x of obs.items){
   if(n(x.at)>=cut)break;
   const i=journal.length,key=id(x);
   need(['seq','at','linked','filed','deadline','election','id','sourceIndex','sourceAt','registry','readAt'].every(f=>integer(x[f])),'bad numeric field');
   const cert=await validator(x);
   need(cert>=n(x.at)&&n(x.at)>=opening&&n(x.opened)===opening&&n(x.seq)===i&&same(x.parent,parent)&&
     n(x.linked)>=last&&n(x.linked)<=n(x.at),'receipt or chain mismatch');
   if(cert>=cut)break;
   if(!i){
     need(!n(x.linked)&&!n(x.id)&&!n(x.sourceIndex)&&!x.input.risks.length&&!n(x.plan.chance)&&!x.plan.costs.length,'bad opening');
   }else{
     need(!plans.has(key)&&n(x.sourceIndex)>lastSource&&n(x.election)>0&&n(x.election)<n(x.id)&&
       n(x.filed)>=opening&&n(x.filed)<=n(x.at)&&n(x.at)<Math.min(END,n(x.deadline)),'invalid or duplicate recommendation');
     const f=reconstruct(x,raw,prior);
     plans.set(key,{...f,x,cert});
     lastSource=n(x.sourceIndex);
   }
   journal.push({id:key,at:n(x.at),cert});parent=await digest(x);last=cert;
 }
 need(journal.length>0,'waiting for the opening receipt');
 const rows=[];
 for(const r of prior.rows){
   if(r.filed<opening)continue;
   const f=plans.get(String(r.id)),x=f?.x;
   if(x)need(n(x.filed)===r.filed&&x.next===r.version&&x.old===r.old&&f.input.target===r.bp&&
     (!r.prob[10]||r.election===n(x.election)&&r.prob[10]===f.input.risks[2])&&
     (!r.prob[3]||r.prob[3]===f.input.risks[0])&&(!r.prob[4]||r.prob[4]===f.input.risks[1]),'paired forecast mismatch');
   const at=f?Math.max(r.times[10]||0,f.cert):0;
   let status=r.status;
   if(!r.learnedAt)status='Waiting for Phase 17 evidence';
   else if(!x)status='No simulation receipt yet';
   else if(at>=END||at>=n(x.deadline)||r.decision&&at>=r.decision)status='Late simulation';
   else if(r.until&&at>=r.until)status='Earlier incident signal';
   const ready=!!(at&&r.ready&&status==='Scored');
   if(ready)need(r.decision&&at<cut&&r.prob.length===11&&r.prob.every(Boolean)&&
      f.input.guard===(r.prob[9]>r.prob[5]),'incomplete matched forecasts');
   rows.push({...r,input:f?.input??null,simulation:f?.simulation??null,prob:[...r.prob,f?.simulation.chance||0],
     times:[...r.times,at],ready,status,y:ready?r.y:null,incident:ready?r.incident:null,simulatedAt:f?.cert??0});
 }
 const unmatched=[...plans.keys()].filter(key=>!rows.some(x=>String(x.id)===key));
 if(unmatched.length)issues.push('Waiting for earlier forecast records.');
 return {cut,opening,issues,rows,journal,unmatched,summary:summarize(rows)};
}
