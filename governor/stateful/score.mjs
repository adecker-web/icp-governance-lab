import {collect as load14,evaluate as score14,cutoff as time14} from '../adaptive/score.mjs';
import {START,END,DAY} from '../trial/core.mjs';
import {connect,read,verify,FIT,MODEL,SOURCE} from './api.mjs';
import {decode} from './compare.mjs';
import {generate} from './plan.mjs';
import {archive,predictions} from './history.mjs';
import {summarize} from './metrics.mjs';
import answers from './outputs.json' with {type:'json'};
const n=Number,visible=(t,c)=>n(t)>0&&n(t)<c;
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load14()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time14(d.base));
export async function evaluate(d,cut=cutoff(d)){
 if(!Number.isSafeInteger(cut)||cut>cutoff(d))throw Error('Invalid reporting time');
 return match(d.obs,await score14(d.base,cut),d.base.base.base.obs.items,cut,verify);
}
export const planFor=x=>generate(x.score.risk,x.score.check,x.score.stance);
export function inspect(x){
 const bad=()=>{throw Error('Invalid stateful record for election '+x.id)};
 if(!Number.isSafeInteger(n(x.id))||n(x.id)<=0||!n(x.at)||n(x.seen)<n(x.at)||x.old===x.next||
   ![x.old,x.next].every(v=>/^[a-f0-9]{40}$/.test(v))||!x.context||x.context.length>360||
   ![x.prompt,x.second].every(v=>v&&v.length<=360)||typeof x.fallback!=='boolean')bad();
 const a=x.score;
 if(n(a.at)){
   if(n(a.at)<n(x.seen)||n(a.at)>=END)bad();
   if(!a.steps||!a.tokens||!n(a.instructions))bad();
   planFor(x);
 }
 if(!x.packet){
   if(x.receipt.length||n(x.flags)||n(x.control)||n(x.recorded))bad();
   return null;
 }
 if(!n(a.at)||n(x.recorded)<n(a.at)||x.packet.length>6000)bad();
 const checked=decode(x,planFor(x),x.packet);
 if(checked.flags!==n(x.flags)||checked.control!==n(x.control))bad();
 return {id:n(x.id),at:n(x.at),old:x.old,next:x.next,prompt:x.prompt,context:x.context,
    second:x.second,fallback:x.fallback,packet:x.packet,...checked};
}
export async function match(obs,prior,stages,cut,validator){
 const {h}=obs,opening=n(h.opened);
 if(h.fit!==FIT||h.source!==SOURCE||h.model!==MODEL||opening<START||opening>=END||
    n(h.finish)!==END||cut>n(h.clock)+1)throw Error('Unrecognized stateful observer');
 const issues=[...prior.issues,...h.issues].filter(Boolean),examples=[],queue=[],rows=[];
 if(n(h.gaps)||n(h.failedJobs)||n(h.missed))issues.push('Review the stateful coverage counters.');
 if(n(h.clock)<END&&n(h.lastScan)+180<n(h.clock))issues.push('Stateful scan delayed.');
 const results=new Map(),seen=new Set(),byId=new Map(stages.map(x=>[String(x.id),x]));
 for(const x of obs.items){
   if(!visible(x.seen,cut))continue;
   const id=n(x.id);
   if(seen.has(id)||n(x.seen)<opening||n(x.at)>=END)throw Error('Duplicate or out-of-window election');
   seen.add(id);
   const result=inspect(x),v=await validator(x),cert=visible(v,cut)?v:0;
   if(cert&&(!result||cert<n(x.recorded)))throw Error('Missing or mistimed evidence');
   const ref=archive.find(z=>z.id===id);
   if(x.example){
     if(!ref||['prompt','context','second','fallback','next','old'].some(k=>x[k]!==ref[k])||
        n(x.at)!==ref.at||cert&&x.packet!==ref.packet)throw Error('Historical input mismatch');
     if(cert){
       const s=x.score;
       if([s.risk,s.check,s.stance,s.margin,s.tokens].join()!==answers[id].join())throw Error('Replay mismatch');
     }
     examples.push({id,cert});continue;
   }
   if(ref||n(x.at)+7*DAY<opening)throw Error('Invalid prospective election');
   queue.push({id,at:n(x.at),seen:n(x.seen),old:x.old,next:x.next,cert,planned:visible(x.score.at,cut),
    flags:cert?result.flags:null,control:cert?result.control:null});
   if(cert)results.set(id,{...result,cert});
 }
 for(const r of prior.rows){
   if(r.filed<opening)continue;
   const stage=byId.get(r.id),x=results.get(r.election),p=r.lab;
   const prev=r.adaptive;
   const paired=x&&p&&prev&&['id','at','old','next','prompt','context','second','fallback'].every(k=>x[k]===prev[k])&&
     x.digests.join()===prev.digests.join()&&x.id===p.id&&x.at===p.at&&x.at<r.filed&&x.old===r.old&&x.next===r.version&&
     x.prompt===p.prompt&&x.context===p.context&&x.digests.join()===p.digests.join();
   const at=paired&&r.matched?Math.max(r.matched,x.cert):0;
   let status=r.status;
   if(!r.matched)status='Waiting for Phase 14 evidence';
   else if(!x)status='No verified sequence result';
   else if(!paired)status='Release or runtime mismatch';
   else if(!stage||n(stage.filed)!==r.filed||!n(stage.deadline)||n(stage.chance)!==r.prob[5]||
       stage.requested.old!==r.old||stage.requested.next!==r.version)throw Error('Unmatched rollout');
   else if(at>=END||at>=n(stage.deadline)||r.decision&&at>=r.decision)status='Late sequence evidence';
   else if(r.until&&at>=r.until)status='Earlier incident signal';
   const ready=!!(at&&r.ready&&status==='Scored');
   if(ready&&(!r.decision||at>=cut||r.prob.some(p=>!p)))throw Error('Incomplete matched forecast');
   const fields=at?predictions(r,x):{prob:[...r.prob,0],stateful:null,guard:0};
   rows.push({...r,...fields,ready,status,y:ready?r.y:null,incident:ready?r.incident:null,
     times:[...r.times,at],qualified:at});
 }
 return {cut,examples,queue,rows,issues,summary:summarize(rows)};
}
