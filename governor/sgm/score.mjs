import {collect as upstream,cutoff as upstreamTime,evaluate as compare} from '../quorum/score.mjs';
import {verify as verifySource,FIT as sourceFit} from '../rollback/api.mjs';
import {START,END,SETTLE} from '../trial/core.mjs';
import {connect,read,digest,verify,MODEL,FIT,sources} from './api.mjs';
import {trials} from './history.mjs';
import {enforce,packet} from './model.mjs';
import {summarize} from './metrics.mjs';
const n=Number,same=(a,b)=>a.length===b.length&&a.every((v,j)=>String(v)===String(b[j]));
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const num=v=>Number.isSafeInteger(n(v))&&n(v)>=0;
const need=(v,why)=>{if(!v)throw Error('SSGI reviewer · '+why)};
const facts=i=>({line:i.line,start:n(i.start),target:n(i.target),passed:n(i.passed),failed:n(i.failed),
   before:i.before.map(n),after:i.after.map(n),tests:i.tests.map(n)});
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),upstream()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,upstreamTime(d.base));
export async function evaluate(d,cut=cutoff(d)){
 need(num(cut)&&cut<=cutoff(d),'cutoff');
 const prior=await compare(d.base,cut);
 let source=d.base;
 while(source&&source.obs?.h.fit!==sourceFit)source=source.base;
 need(source,'missing release packets');
 return match(d.obs,prior,source.obs.items,cut,verify,verifySource);
}
export async function match(obs,prior,packets,cut,certify,sourceCert){
 const {h,items}=obs,opened=n(h.opened);
 need(h.fit===FIT&&h.model===MODEL&&same(h.sources,sources)&&n(h.finish)===END&&n(h.settle)===SETTLE&&
  opened>=START&&opened<END&&opened<cut&&cut<=n(h.clock)+1&&n(h.count)===items.length&&items.length<=1028,'unexpected software or clock');
 const journal=[],samples=[],reviews=new Map(),issues=[...prior.issues,...h.issues].filter(Boolean);
 if(n(h.failedJobs)||n(h.skipped)||n(h.late)||n(h.gaps))issues.push('Check coverage and excluded reviews.');
 if(n(h.clock)<END&&n(h.clock)-n(h.lastScan)>180)issues.push('Review scan delayed.');
 let parent=[],last=0;
 for(const x of items){
   if(n(x.at)>=cut)break;
   const id=String(x.id),kind=n(x.kind),at=n(x.at),seq=n(x.seq);
   need(['id','seq','at','kind','seen','filed','deadline','election','steps','instructions','readAt','registry','linked'].every(k=>num(x[k])),'integer');
   const cert=await certify(x);
   need(cert>=at&&at>=opened&&n(x.opened)===opened&&seq===journal.length&&same(parent,x.parent)&&
     n(x.linked)>=last&&n(x.linked)<=at,'invalid receipt chain');
   if(cert>=cut)break;
   if(!seq)need(kind===0&&id==='0'&&!x.call&&!x.output.length&&!n(x.linked),'invalid opening');
   else{
     const input=facts(x.input),output=x.output.map(n),op=enforce(input,output);
     need(n(x.seen)>=opened&&n(x.seen)<=at&&n(x.steps)>0&&n(x.steps)<=224&&n(x.instructions)>0&&
       op.call===x.call&&at<END,'verdict or cost');
     if(kind===1){
       const s=trials[n(id)-1];
       need(['1','2','4'].includes(id)&&!samples.some(v=>v.id===id)&&!n(x.filed)&&!n(x.registry)&&
           JSON.stringify(packet(input))===JSON.stringify(packet(s.input))&&same(output,s.output)&&
           op.call===s.call,'startup inference mismatch');
       samples.push({id,seq,cert,input,output,...op,instructions:n(x.instructions),steps:n(x.steps),seconds:cert-n(x.seen)});
     }else{
       need(kind===2&&!reviews.has(id)&&n(id)>n(x.election)&&n(x.election)>0&&n(x.filed)>=opened&&
         n(x.filed)<=n(x.seen)&&n(x.seen)<=n(x.readAt)&&n(x.readAt)<=at&&at<n(x.deadline)&&n(x.registry)>0&&
         x.sourceA.length===32&&x.sourceB.length===32&&[x.old,x.next].every(v=>/^[a-f0-9]{40}$/.test(v))&&x.old!==x.next,'invalid live action');
       const v=packets.find(v=>!v.example&&String(v.id)===id);
       need(v&&v.receipt.length&&!v.reason&&(await sourceCert(v))<=n(x.seen)&&v.line===input.line&&
         n(v.passed)===input.passed&&n(v.failed)===input.failed&&v.requested.old===x.old&&v.requested.next===x.next&&
         n(v.requested.bp)===input.target&&['election','filed','deadline'].every(k=>String(v[k])===String(x[k]))&&
         same(v.previous.caps,input.before)&&same(v.candidate.caps,input.after)&&same(v.previous.digest,x.sourceA)&&
         same(v.candidate.digest,x.sourceB),'release inputs disagree');
       reviews.set(id,{id,seq,example:false,cert,seen:n(x.seen),old:x.old,version:x.next,registry:String(x.registry),filed:n(x.filed),
         election:n(x.election),deadline:n(x.deadline),sourceA:hex(x.sourceA),sourceB:hex(x.sourceB),input,output,...op,
         instructions:n(x.instructions),steps:n(x.steps)});
     }
   }
   journal.push({id,seq,kind,at,cert});last=cert;parent=await digest(x);
 }
 need(journal.length,'opening certificate unavailable');
 const rows=[];
 for(const r of prior.rows){
   if(r.filed<opened||r.filed>=Math.min(END,cut))continue;
   const v=reviews.get(String(r.id));
   if(v)need(v.old===r.old&&v.version===r.version&&v.filed===r.filed&&v.input.target===r.target,'different action');
   const matched=!!(v&&r.eligible&&r.input&&r.plan&&r.decision&&v.input.start===r.start&&same(v.input.tests,r.input.tests));
   const eligible=!!(matched&&v.cert<Math.min(v.deadline,END,r.decision));
   const ready=!!(eligible&&r.ready);
   const status=!v?'Awaiting review':!r.decision?'Awaiting NNS decision':!matched?'Unmatched evidence':
        !eligible?'Late review':r.status;
   rows.push({id:r.id,version:r.version,old:r.old,filed:r.filed,example:false,...v,decision:r.decision,failed:r.failed,
     eligible,ready,checks:eligible?r.calls[1]:null,panel:eligible?r.plan.call:null,status,y:ready?r.y:null,incident:ready?r.incident:null});
 }
 for(const v of reviews.values())if(!rows.some(r=>String(r.id)===v.id))
   rows.push({...v,eligible:false,ready:false,checks:null,panel:null,status:'Awaiting matched case',y:null,incident:null});
 return {cut,opened,journal,samples,issues,rows,summary:summarize(rows)};
}
