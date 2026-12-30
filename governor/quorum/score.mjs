import {collect as load19,cutoff as time19,evaluate as score19} from '../veto/score.mjs';
import {evaluate as score18} from '../simulation/score.mjs';
import {START,END,SETTLE} from '../trial/core.mjs';
import {connect,read,verify,digest,action,seal,FIT,sources} from './api.mjs';
import {decide,features} from './model.mjs';
import {evidence} from './history.mjs';
import {summarize} from './metrics.mjs';
const n=Number,id=x=>String(x.id),need=(ok,msg)=>{if(!ok)throw Error('Panel audit · '+msg)};
const same=(a,b)=>a.length===b.length&&a.every((v,k)=>String(v)===String(b[k]));
const natural=v=>Number.isSafeInteger(n(v))&&n(v)>=0;
const bytes=(a,len)=>a.length===len&&Array.from(a).every(v=>Number.isInteger(v)&&v>=0&&v<256);
const pack=i=>({start:n(i.start),target:n(i.target),control:n(i.control),guard:i.guard,risks:i.risks.map(n),tests:i.tests.map(n)});
const blank=p=>!p.members.length&&!p.votes.length&&!p.call&&!p.reason&&!p.strict&&!p.independent&&
  !n(p.approvals)&&!n(p.families)&&!n(p.support);
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load19()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time19(d.base));
export async function evaluate(d,cut=cutoff(d)){
 need(natural(cut)&&cut<=cutoff(d),'invalid cutoff');
 const prior=await score19(d.base,cut);
 // Phase 18 preserves the incident boundary and all of the upstream test
 // results even when the four-way report only needs the final decisions.
 const stages=await score18(d.base.base,cut);
 return match(d.obs,prior,{veto:d.base.obs,sim:d.base.base.obs,stages},cut,verify);
}
function reconstruct(x,prior,raw){
 const k=n(x.sourceIndex),a=raw.veto.items[k],r=prior.journal[k];
 need(a&&r&&r.cert<=n(x.at)&&r.id===id(x)&&a.receipt.length&&n(a.seq)===k&&n(a.at)===n(x.sourceAt),'missing Phase 19');
 const b=raw.sim.items[n(a.sourceIndex)],input=pack(x.input);
 features(input);
 need(b&&b.receipt.length&&n(b.at)===n(a.sourceAt)&&String(b.registry)===String(x.registry)&&n(x.registry)>0,'wrong registry');
 for(const v of [a,b])need(['id','election','filed','deadline','old','next'].every(key=>String(v[key])===String(x[key])),'different action');
 need(input.start===n(a.start)&&input.target===n(a.target)&&input.control===n(a.input.control)&&
   input.guard===a.input.guard&&same(input.risks.slice(0,3),b.input.risks),'evidence mismatch');
 return input;
}
export async function match(obs,prior,raw,cut,validator){
 const {h}=obs,opening=n(h.opened);
 need(h.fit===FIT&&same(h.sources,sources)&&n(h.finish)===END&&n(h.settle)===SETTLE&&opening>=START&&opening<END&&
   opening<cut&&cut<=n(h.clock)+1&&n(h.count)===obs.items.length&&obs.items.length<=2049,'wrong observer or interval');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(n(h.gaps)||n(h.failedJobs)||n(h.skipped)||n(h.late))issues.push('Review the router coverage counters.');
 if(n(h.clock)<SETTLE&&n(h.lastScan)+180<n(h.clock))issues.push('Delayed router scan.');
 const journal=[],commits=new Map();
 let parent=[],last=0,source=0;
 for(const x of obs.items){
   if(n(x.at)>=cut)break;
   const i=journal.length,key=id(x),kind=n(x.kind);
   need(['seq','kind','at','linked','filed','deadline','election','id','sourceIndex','sourceAt','registry','instructions',
     'commit','decision'].every(f=>natural(x[f])),'invalid field');
   const cert=await validator(x);
   need(cert>=n(x.at)&&n(x.at)>=opening&&n(x.opened)===opening&&n(x.seq)===i&&same(x.parent,parent)&&
     n(x.linked)>=last&&n(x.linked)<=n(x.at),'invalid receipt chain');
   if(cert>=cut)break;
   if(!i){
     need(!kind&&!n(x.id)&&!n(x.linked)&&!n(x.commit)&&!n(x.decision)&&!x.seals.length&&!x.seed.length&&blank(x.plan),'invalid opening');
   }else if(kind===1){
     need(!commits.has(key)&&n(x.sourceIndex)>source&&n(x.election)>0&&n(x.election)<n(x.id)&&
       n(x.filed)>=opening&&n(x.filed)<=n(x.sourceAt)&&n(x.sourceAt)<=n(x.at)&&n(x.at)<Math.min(END,n(x.deadline))&&
       !x.seed.length&&!n(x.commit)&&!n(x.decision)&&blank(x.plan)&&x.seals.length===7&&x.seals.every(v=>bytes(v,32))&&
       new Set(x.seals.map(s=>s.join())).size===7,'duplicate, late or malformed commitment');
     commits.set(key,{x,input:reconstruct(x,prior,raw),cert});
     source=n(x.sourceIndex);
   }else{
     const f=commits.get(key);
     need(kind===2&&f&&!f.revealed&&n(x.commit)===n(f.x.seq)&&bytes(x.seed,32)&&action(x)===action(f.x)&&
       n(x.instructions)===n(f.x.instructions)&&n(x.decision)>n(x.filed)&&n(x.decision)<=n(x.at)&&n(x.at)<SETTLE,'unexpected reveal');
     const omit=x.seed[0]%8,plan=decide(f.input,omit),seals=await seal(f.x,x.seed,plan);
     need(x.seals.length===7&&seals.every((s,j)=>same(s,x.seals[j])&&same(s,f.x.seals[j]))&&
       Object.entries(plan).every(([k,v])=>Array.isArray(v)?same(v,x.plan[k]):String(v)===String(x.plan[k])),'reveal differs from commitments');
     Object.assign(f,{plan,omit,revealed:cert,decision:n(x.decision)});
   }
   journal.push({id:key,at:n(x.at),cert,kind});parent=await digest(x);last=cert;
 }
 need(journal.length>0,'opening receipt missing');
 const rows=[];
 for(const r of prior.rows){
   if(r.filed<opening||r.filed>=Math.min(END,cut))continue;
   const f=commits.get(id(r)),x=f?.x,s=raw.stages.rows.find(s=>id(s)===id(r));
   const committed=f?.cert??null,revealed=f?.revealed??null;
   const complete=!!(x&&s?.input&&r.eligible&&s.prob.length===12&&s.times.length===12&&
     s.times.every(t=>t>0&&t<=committed)&&!f.input.tests.includes(2));
   if(complete){
     const p=evidence(s);
     need(s.election===n(x.election)&&s.filed===n(x.filed)&&s.version===x.next&&s.old===x.old&&
       JSON.stringify(p)===JSON.stringify(f.input),'unmatched panel evidence');
   }
   if(revealed&&r.decision)need(f.decision===r.decision,'NNS decision mismatch');
   const timely=!!(complete&&committed<Math.min(n(x.deadline),END,r.decision||END,s.until||END));
   const eligible=!!(timely&&revealed&&revealed<SETTLE&&r.decision);
   const ready=!!(eligible&&r.ready);
   const status=!x?'No commitment':!complete?'Insufficient evidence':!timely?'Late commitment':
     !revealed?'Sealed':!eligible?'Unconfirmed reveal':r.calls[0]==='Rejected'?'Rejected · unknown':
     r.failed?'Execution failed':ready?r.y?'Reversed':'No observed reversal':'Following outcome';
   rows.push({...r,input:eligible?f.input:null,plan:eligible?f.plan:null,omit:eligible?f.omit:null,committed,revealed,
     instructions:f?n(x.instructions):null,wait:null,alternatives:eligible?Array.from({length:8},(_,j)=>decide(f.input,j).call):[],
     eligible,ready,status,y:ready?r.y:null,incident:ready?r.incident:null});
 }
 const unmatched=[...commits.keys()].filter(key=>!rows.some(x=>x.id===key));
 if(unmatched.length)issues.push('Waiting for earlier records.');
 return {cut,opening,issues,rows,journal,unmatched,summary:summarize(rows)};
}
