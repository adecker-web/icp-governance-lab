import {verify,read,connect,FIT,SOURCE,MODEL} from './api.mjs';
import {collect as collect10,evaluate as evaluate10,cutoff as cutoff10} from '../evidence/score.mjs';
import {END,START} from '../trial/core.mjs';
import {history} from './history.mjs';
import limits from './limits.json' with {type:'json'};
import {flag,predict,summarize} from './metrics.mjs';
const n=Number;
const visible=(t,c)=>n(t)>0&&n(t)<c;
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const addr=/^[0-9a-f]{40}$/;
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),collect10()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,cutoff10(d.base));
export async function evaluate(d,cut=cutoff(d)){
 if(!Number.isSafeInteger(cut)||cut>cutoff(d))throw Error('Invalid window');
 const prior=await evaluate10(d.base,cut);
 return match(d.obs,prior,d.base.ev.items,cut,verify);
}
export function inspect(x){
 const bad=k=>{throw Error('Invalid '+k+' for #'+x.id)};
 const p=x.requested,s=x.score;
 if(!addr.test(p.next)||!addr.test(p.old)||p.old===p.next||n(p.bp)<=0||n(p.bp)>10000||
   n(x.reverse)<=0||n(x.issued)<n(x.filed)||n(x.seen)<n(x.issued))bad('stage');
 if(x.reason){
   if(n(x.rules)||n(x.chance)||n(s.at)||x.receipt.length)bad('abstention');
   return 'unknown';
 }
 for(const v of [x.previous,x.candidate]){
   if(v.digest.length!==32||v.caps.length!==6||!n(v.caps[1])||!n(v.caps[3])||!n(v.caps[5])||
      !n(v.at)||n(s.at)&&n(v.at)>n(s.at))bad('source');
 }
 if(!n(x.election)||!n(x.ref)||n(x.ref)>=n(x.id)||n(x.election)>=n(x.id))bad('lineage');
 const signal=flag(x.previous.caps,x.candidate.caps);
 if(x.prompt!=='Change: '+x.line+'. Compatibility: '+signal+'.'||
    x.context!=='Rollout '+p.bp+' bp. Earlier subnet actions: '+x.passed+' executed, '+x.failed+' failed.')bad('evidence');
 const [rule,value]=predict(n(x.reverse),signal,n(x.passed),n(x.failed),s);
 if(rule!==n(x.rules)||n(x.chance)!==(n(s.at)?value:0))bad('risk');
 if(n(s.at)&&(n(s.at)<n(x.seen)||s.stance>2||s.risk>5||s.check>5||!s.tokens||!s.steps))bad('model');
 return signal;
}
export function eligibility(r,x,cert,stop){
 if(!x)return 'Missing Phase 11';
 if(x.reason)return x.reason;
 if(!cert)return 'Awaiting receipt';
 if(cert>=n(x.deadline)||cert>=END||r.decision&&cert>=r.decision)return 'Late forecast';
 if(stop&&Math.max(cert,r.slow,r.phase9,r.early)>=stop)return 'Prior incident signal';
 if(!r.reversal?.ready)return r.watch||'Pending follow-up';
 return 'Scored';
}
export async function match(obs,prior,raw,cut,verifyRow){
 const {h}=obs;
 if(h.fit!==FIT||h.source!==SOURCE||h.model!==MODEL||n(h.opened)<START||n(h.opened)>=END||
    n(h.finish)!==END||cut>n(h.clock)+1)throw Error('Wrong deployment');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(h.backlog||n(h.missed)||n(h.failedJobs)||n(h.gaps))issues.push('Check observer coverage counters.');
 if(n(h.clock)<END&&(n(h.clock)>n(h.lastScan)+75||n(h.clock)>n(h.lastNetwork)+600))issues.push('Observation delayed.');
 if(h.feedIssue||h.sourceIssue)issues.push('A public feed is unavailable. See diagnostics.');
 const evidence=new Map(raw.map(x=>[String(x.id),x]));
 const notices=h.notices.filter(z=>visible(z.at,cut)).map(z=>({id:String(z.id),at:n(z.at),kind:z.kind,version:z.version}));
 const rows=[],examples=[],seen=new Set(),entries=new Map();
 for(const x of obs.items){
   if(!visible(x.seen,cut))continue;
   const id=String(x.id);
   if(seen.has(id)||x.example!==(n(x.filed)<n(h.opened))||n(x.filed)>=END)throw Error('Invalid cohort');
   seen.add(id);
   const signal=inspect(x),cert=await verifyRow(x),early=visible(cert,cut)?cert:0;
   if(x.example){
     const z=history.find(y=>y.id===id);
     if(!z||z.context!==x.context||z.prompt!==x.prompt||z.version!==x.requested.next||z.old!==x.requested.old||
       z.rules!==n(x.rules)||limits[z.old].digest!==hex(x.previous.digest)||limits[z.next].digest!==hex(x.candidate.digest)||
       early&&(z.prob[4]!==n(x.chance)||Object.keys(z.score).some(k=>z.score[k]!==x.score[k])))throw Error('Replay mismatch');
     examples.push({id,early,at:n(x.score.at),instructions:n(x.score.instructions)});continue;
   }
   entries.set(id,{x,early,signal});
 }
 for(const r of prior.rows){
   const y=evidence.get(r.id);
   if(!y||!y.engine||n(y.filed)<n(h.opened)||!r.reversal||!n(y.reverse))continue;
   const {x,early=0,signal='unknown'}=entries.get(r.id)||{};
   entries.delete(r.id);
   const p=y.requested,version=p.next;
   if(x&&(n(x.filed)!==n(y.filed)||n(x.deadline)!==n(y.deadline)||n(x.issued)!==n(y.issued)||
      x.requested.next!==version||x.requested.old!==p.old||n(x.requested.bp)!==n(p.bp)||n(y.reverse)!==n(x.reverse)))
      throw Error('Stage does not match registry receipt');
   const reverse=raw.filter(z=>!z.example&&z.engine&&visible(z.filed,cut)&&(
     (z.requested.next===p.old&&z.requested.old===version)||
     (z.requested.next===version&&z.requested.old===p.old&&n(z.requested.bp)<n(p.bp)&&n(z.filed)>n(y.filed))));
   const stops=[...notices.filter(z=>z.version===version).map(z=>z.at),...reverse.map(z=>n(z.filed))];
   const until=stops.length?Math.min(...stops):0;
   const status=eligibility(r,x,early,until),ready=status==='Scored';
   const prob=[...r.reversal.prob,early?n(x.chance):0];
   const times=[r.early,r.phase9,r.early,r.slow,early,early];
   rows.push({id:r.id,version,old:p.old,next:version,bp:n(p.bp),filed:n(y.filed),example:false,
     status,ready,prob,rules:early?n(x.rules):0,early,until,times,signal:early?signal:'unknown',
     y:ready?r.reversal.y:null,incident:ready?r.reversal.incident:null,
     ref:early?n(x.ref):0,election:early?n(x.election):0,line:early?x.line:'',context:early?x.context:'',
     score:early?{risk:x.score.risk,check:x.score.check,stance:x.score.stance,margin:x.score.margin,tokens:x.score.tokens}:null,
     digest:early?hex(x.candidate.digest):'',previous:early?hex(x.previous.digest):''});
 }
 if(entries.size)issues.push('Waiting for matching Phase 10 observations.');
 return {cut,rows,examples,notices,issues,unlinked:[...entries.keys()],missing:prior.missing,summary:summarize(rows)};
}
