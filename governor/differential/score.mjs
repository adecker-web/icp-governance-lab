import {collect as load12,evaluate as score12,cutoff as time12} from '../regression/score.mjs';
import {START,END} from '../trial/core.mjs';
import {connect,read,verify,FIT,MODEL,SOURCE} from './api.mjs';
import {decode,risk} from './compare.mjs';
import {archive} from './history.mjs';
import {summarize} from './metrics.mjs';
const n=Number,visible=(t,c)=>n(t)>0&&n(t)<c;
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load12()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time12(d.base));
export async function evaluate(d,cut=cutoff(d)){
 if(!Number.isSafeInteger(cut)||cut>cutoff(d))throw Error('Future reporting cutoff');
 return match(d.obs,await score12(d.base,cut),d.base.obs.items,cut,verify);
}
export function inspect(x){
 const bad=()=>{throw Error('Inconsistent differential record for election '+x.id)};
 if(!n(x.id)||!n(x.at)||n(x.seen)<n(x.at)||x.old===x.next||![x.old,x.next].every(v=>/^[a-f0-9]{40}$/.test(v))||
   !x.prompt||!x.context||x.prompt.length>360||x.context.length>180)bad();
 const s=x.score,plan=[s.risk,s.check,s.stance,s.margin,s.tokens];
 if(n(s.at)&&(n(s.at)<n(x.seen)||!s.steps||!s.tokens||s.risk>=6||s.check>=6||s.stance>=3))bad();
 if(!x.packet){
   if(x.receipt.length||n(x.flags)||n(x.control)||n(x.recorded))bad();
   return null;
 }
 if(!n(s.at)||n(x.recorded)<n(s.at))bad();
 const checked=decode(x,plan,x.packet);
 if(checked.flags!==n(x.flags)||checked.control!==n(x.control))bad();
 return {id:n(x.id),at:n(x.at),old:x.old,next:x.next,plan,prompt:x.prompt,context:x.context,...checked};
}
export async function match(obs,prior,raw,cut,validator){
 const h=obs.h,opening=n(h.opened);
 if(h.fit!==FIT||h.source!==SOURCE||h.model!==MODEL||opening<START||opening>=END||n(h.finish)!==END||cut>n(h.clock)+1)
   throw Error('Unrecognized deployment');
 const issues=[...prior.issues,...h.issues].filter(Boolean),examples=[],queue=[],rows=[];
 if(n(h.gaps)||n(h.failedJobs)||n(h.missed))issues.push('Check runtime coverage.');
 if(n(h.clock)<END&&n(h.lastScan)+180<n(h.clock))issues.push('Delayed election scan.');
 const lab=new Map(),seen=new Set(),stages=new Map(raw.map(x=>[String(x.id),x]));
 for(const x of obs.items){
   if(!visible(x.seen,cut))continue;
   const id=n(x.id);
   if(seen.has(id)||n(x.seen)<opening||n(x.at)>=END)throw Error('Duplicate or out-of-window election');
   seen.add(id);
   const result=inspect(x),v=await validator(x),cert=visible(v,cut)?v:0;
   if(x.example){
     const ref=archive.find(z=>z.id===id);
     if(!ref||['prompt','context','next','old'].some(k=>x[k]!==ref[k])||n(x.at)!==ref.at||
        cert&&(!result||x.packet!==ref.packet||ref.plan.some((k,i)=>result.plan[i]!==k)))throw Error('Historical receipt mismatch');
     examples.push({id,cert});continue;
   }
   if(archive.some(a=>a.id===id))throw Error('Example in trial');
   if(cert&&!result)throw Error('Missing paired run');
   queue.push({id,at:n(x.at),seen:n(x.seen),old:x.old,next:x.next,cert,planned:visible(x.score.at,cut),
     flags:cert?result.flags:null,control:cert?result.control:null});
   if(cert)lab.set(id,{...result,cert});
 }
 for(const r of prior.rows){
   if(r.filed<opening)continue;
   const f=stages.get(r.id),x=lab.get(r.election);
   const linked=x&&x.at<r.filed&&x.old===r.old&&x.next===r.version;
   const sealed=linked&&r.cert?Math.max(x.cert,r.cert):0;
   let status=r.status;
   if(!r.cert)status='Waiting for Phase 12';
   else if(!x)status='No verified runtime result';
   else if(!linked)status='Version pair mismatch';
   else if(!f||n(f.filed)!==r.filed||f.requested.old!==r.old||f.requested.next!==r.version||
           n(f.chance)!==r.prob[5]||!n(f.deadline))throw Error('Unmatched Phase 12 forecast');
   else if(sealed>=END||sealed>=n(f.deadline)||r.decision&&sealed>=r.decision)status='Late runtime evidence';
   else if(r.until&&sealed>=r.until)status='Earlier incident signal';
   const ready=!!(sealed&&r.ready&&status==='Scored');
   if(ready&&!r.decision)throw Error('Missing NNS decision');
   const g=sealed?risk(r.prob[5],x.flags):0,fixed=sealed?risk(r.prob[5],x.control):0;
   rows.push({...r,ready,status,y:ready?r.y:null,incident:ready?r.incident:null,lab:linked?x:null,fixed,
     prob:[...r.prob,g],times:[...r.times,sealed],sealed});
 }
 return {cut,examples,queue,rows,issues,summary:summarize(rows)};
}
