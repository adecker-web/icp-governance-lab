import {verify,read,connect,FIT,SOURCE,MODEL,limits} from './api.mjs';
import {collect as collect11,evaluate as evaluate11,cutoff as cutoff11} from '../rollback/score.mjs';
import {START,END} from '../trial/core.mjs';
import {history} from './history.mjs';
import sources from '../rollback/limits.json' with {type:'json'};
import {select,checkBytes,decide} from './probes.mjs';
import {summarize} from './metrics.mjs';
const n=Number;
const visible=(t,c)=>n(t)>0&&n(t)<c;
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),collect11()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,cutoff11(d.base));
export async function evaluate(d,cut=cutoff(d)){
 if(!Number.isSafeInteger(cut)||cut>cutoff(d))throw Error('Invalid evaluation time');
 const prior=await evaluate11(d.base,cut);
 // Use the same NNS decision that was reconciled by Phases 9 and 10.
 const decisions=new Map(d.base.base.ev.items.map(x=>[String(x.id),visible(x.decided,cut)?n(x.decided):0]));
 const rows=prior.rows.map(r=>({...r,decision:decisions.get(r.id)||0}));
 return match(d.obs,{...prior,rows},d.base.obs.items,cut,verify);
}
export const context=x=>(x.score.stance===1&&x.score.margin>=20?'Investigate. ':'Routine. ')+x.context;
export function inspect(x){
 const bad=k=>{throw Error('Invalid '+k+' for #'+x.id)};
 const p=x.requested,s=x.score;
 if(!/^[0-9a-f]{40}$/.test(p.next)||!/^[0-9a-f]{40}$/.test(p.old)||p.old===p.next||n(p.bp)<=0||n(p.bp)>10000||
    n(x.seen)<n(x.issued)||n(x.issued)<n(x.filed)||!n(x.base)||!n(x.prior)||!n(x.rules))bad('stage');
 for(const v of [x.previous,x.candidate])if(v.digest.length!==32||v.caps.length!==6||!n(v.at)||n(v.at)>n(x.issued))bad('source');
 if(!n(s.at)){
   if(n(x.chance)||x.receipt.length||x.tests.length||x.action!=='Pending')bad('partial result');
   return {};
 }
 if(n(s.at)<n(x.seen)||s.risk>5||s.check>5||s.stance>2||!s.tokens||!s.steps)bad('model');
 const a=x.previous.caps,b=x.candidate.caps;
 const output={primary:s.risk,secondary:s.check,shape:s.stance,margin:s.margin,tokens:s.tokens};
 const plan=select(a,b,output),tests=checkBytes(a,b,plan,x.tests);
 const {chance,action}=decide(n(x.base),n(x.rules),n(x.prior),tests);
 if(chance!==n(x.chance)||action!==x.action||plan.forced!==x.forced)bad('decision');
 return {plan,tests,output,action,chance};
}
function linked(x,v){
 if(!v||n(v.filed)!==n(x.filed)||n(v.score.at)!==n(x.issued)||n(v.deadline)!==n(x.deadline)||v.example||
    x.prompt!==v.prompt||x.context!==context(v)||x.requested.old!==v.requested.old||x.requested.next!==v.requested.next||
    n(x.requested.bp)!==n(v.requested.bp)||limits(x.previous)!==limits(v.previous)||limits(x.candidate)!==limits(v.candidate)||
    n(x.base)!==n(v.reverse)||n(x.rules)!==n(v.rules)||n(x.prior)!==n(v.chance))return false;
 return true;
}
export function eligibility(r,x,cert){
 if(!x)return r.early?'No Phase 12 record':r.status;
 if(!cert||!r.early)return 'Awaiting receipt';
 if(cert>=n(x.deadline)||cert>=END)return 'Late forecast';
 if(r.until&&cert>=r.until)return 'Prior incident signal';
 if(!r.ready)return r.status;
 return 'Scored';
}
export async function match(obs,prior,raw,cut,validator){
 const {h}=obs;
 if(h.fit!==FIT||h.source!==SOURCE||h.model!==MODEL||n(h.opened)<START||n(h.opened)>=END||
     n(h.finish)!==END||cut>n(h.clock)+1)throw Error('Wrong regression trial');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(h.backlog||n(h.missed)||n(h.failedJobs)||n(h.gaps))issues.push('See Phase 12 coverage counters.');
 if(n(h.clock)<END&&n(h.clock)>n(h.lastScan)+60)issues.push('Phase 12 scan delayed.');
 const rows=[],examples=[],seen=new Set(),entries=new Map(),evidence=new Map(raw.map(x=>[String(x.id),x]));
 for(const x of obs.items){
   if(!visible(x.seen,cut))continue;
   const id=String(x.id);
   if(seen.has(id)||x.example!==(n(x.filed)<n(h.opened))||n(x.filed)>=END)throw Error('Invalid cohort');
   seen.add(id);
   const result=inspect(x),t=await validator(x),cert=visible(t,cut)?t:0;
   if(x.example){
     const z=history.find(y=>y.id===id);
     if(!z||x.context!==context(z)||x.prompt!==z.prompt||z.version!==x.requested.next||z.old!==x.requested.old||
        sources[z.old].digest!==hex(x.previous.digest)||sources[z.next].digest!==hex(x.candidate.digest)||
        z.prob[2]!==n(x.base)||z.rules!==n(x.rules)||z.prob[4]!==n(x.prior)||
        cert&&(z.prob[5]!==result.chance||z.action!==result.action||Object.keys(z.output).some(k=>z.output[k]!==result.output[k])))
       throw Error('Demonstration mismatch #'+id);
     examples.push({id,cert,at:n(x.score.at),instructions:n(x.score.instructions)});continue;
   }
   entries.set(id,{x,cert,result});
 }
 for(const r of prior.rows){
   if(r.filed<n(h.opened))continue;
   const {x,cert=0,result}=entries.get(r.id)||{};
   entries.delete(r.id);
   const v=evidence.get(r.id);
   if(x&&!linked(x,v))throw Error('Unmatched test input #'+r.id);
   let status=eligibility(r,x,cert);
   if(cert&&r.decision&&cert>=r.decision)status='Late forecast';
   const ready=status==='Scored'&&r.ready&&!!cert&&!!r.early;
   if(ready&&(!r.decision||r.prob[4]!==n(x.prior)))throw Error('Missing verified decision');
   rows.push({...r,status,ready,y:ready?r.y:null,incident:ready?r.incident:null,cert,ref12:cert?n(x.ref):0,
      ...(cert?result:{tests:[],action:'Pending'}),prob:[...r.prob,cert?result.chance:0],times:[...r.times.slice(0,5),cert]});
 }
 if(entries.size)issues.push('Waiting for linked forecasts.');
 return {cut,rows,examples,issues,unlinked:[...entries.keys()],missing:prior.missing,summary:summarize(rows)};
}
