import {collect as load16,cutoff as time16,evaluate as score16} from '../council/score.mjs';
import {START,END,SETTLE,WEEK} from '../trial/core.mjs';
import {connect,read,verify,digest,FIT,sources} from './api.mjs';
import {predict} from './model.mjs';
import {summarize} from './metrics.mjs';
const n=Number,need=(ok,msg)=>{if(!ok)throw Error('Learning audit · '+msg)};
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>String(x)===String(b[i]));
const integer=v=>Number.isSafeInteger(n(v))&&n(v)>=0;
const id=x=>String(x.id),address=s=>/^[a-f0-9]{40}$/.test(s);
const pair=(a,b)=>a.old===b.old&&a.next===b.next&&n(a.bp)===n(b.bp);
const sameForecast=(a,b)=>pair(a.pair,b.pair)&&same(a.used,b.used)&&
 ['id','filed','deadline','election','prior','base','band','freeze','hits','chance'].every(k=>n(a[k])===n(b[k]));
export async function collect(){
 const [obs,base]=await Promise.all([connect().then(read),load16()]);
 return {obs,base};
}
export const cutoff=d=>Math.min(n(d.obs.h.clock)+1,time16(d.base));
export async function evaluate(d,cut=cutoff(d)){
 need(integer(cut)&&cut<=cutoff(d),'invalid reporting time');
 const prior=await score16(d.base,cut);
 const regression=d.base.base.base.base.base,positions=regression.base.base;
 return match(d.obs,prior,{stages:regression.obs.items,p9:positions.p9,ev:positions.ev},cut,verify);
}
// Recheck the signed update against two independent execution records and
// the stored observer's event stream, restricted to what it had already seen.
export function outcome(x,f,raw){
 const end=n(x.executed)+WEEK,seen=n(x.at);
 need(n(x.decision)>f.sealed&&f.sealed<n(x.deadline)&&f.sealed<END&&n(x.executed)>=n(x.decision)&&
   n(x.through)>=end&&n(x.through)<=seen&&seen<SETTLE&&end<SETTLE,'premature or late outcome');
 const rows=[raw.p9,raw.ev].map(q=>q.items.find(r=>id(r)===id(x)));
 for(const v of rows)need(v&&v.engine&&!v.example&&v.early.length&&n(v.status)===4&&!n(v.failed)&&pair(v.requested,x.pair)&&
   n(v.filed)===n(x.filed)&&n(v.decided)===n(x.decision)&&n(v.executed)===n(x.executed),'unconfirmed execution');
 const [p,e]=rows,h=raw.p9.h;
 need(n(p.roll)&&n(e.reverse)&&e.slow.length&&n(p.observedDecision)>0&&n(p.observedDecision)<=seen&&
   n(p.resolvedAt)>=n(x.executed)&&n(p.resolvedAt)<=seen&&n(h.through)>=n(x.through)&&
   (!n(h.loss)||n(h.loss)>end),'missing coverage');
 const relevant=h.alerts.filter(v=>!v.failure&&n(v.seen)<=seen&&n(v.at)<=n(v.seen));
 need(relevant.some(v=>id(v)===id(x)&&n(v.at)===n(x.executed)&&pair(v.pair,x.pair)),'missing deployment');
 const hit=relevant.filter(v=>n(v.at)>n(x.executed)&&n(v.at)<=end&&v.pair.old===x.pair.old&&v.pair.next===x.pair.next&&
   n(v.pair.bp)<n(x.pair.bp)).sort((a,b)=>n(a.at)-n(b.at))[0];
 need(n(hit?.id||0)===n(x.incident),'reversal mismatch');
 return Number(!!hit);
}
export async function match(obs,prior,raw,cut,validator){
 const {h}=obs,opening=n(h.opened);
 need(h.fit===FIT&&same(h.sources,sources)&&n(h.finish)===END&&n(h.settle)===SETTLE&&opening>=START&&opening<END&&
    opening<cut&&cut<=n(h.clock)+1&&n(h.count)===obs.items.length,'wrong learner or interval');
 const issues=[...prior.issues,...h.issues].filter(Boolean);
 if(n(h.gaps)||n(h.failedJobs))issues.push('Review the learning observer coverage counters.');
 if(n(h.clock)<SETTLE&&n(h.lastScan)+180<n(h.clock))issues.push('Learning observer delayed.');
 const journal=[],forecasts=new Map(),frozen=new Map(),updates=[],known=new Set();
 const stages=new Map(raw.stages.map(s=>[id(s),s]));
 let parent=[],last=0;
 for(const x of obs.items){
   if(n(x.at)>=cut)break;
   const i=journal.length,k=n(x.kind),key=id(x),v=x.pair.next;
   need(['seq','kind','at','linked','filed','deadline','election','id','prior','base','band','freeze','hits','chance','decision','executed','through','incident'].every(f=>integer(x[f])),'bad numeric field');
   const cert=await validator(x);
   need(cert>=n(x.at)&&n(x.at)>=opening&&n(x.opened)===opening&&n(x.seq)===i&&
     same(x.parent,parent)&&n(x.linked)>=last&&n(x.linked)<=n(x.at),'receipt or chain mismatch');
   if(cert>=cut)break;
   if(i){
     const prev=journal.at(-1);
     prev.sealed=n(x.linked);
     if(prev.kind===2)updates.at(-1).at=prev.sealed;
   }
   const entry={kind:k,id:key,at:n(x.at),cert,sealed:cert};
   if(!i){
     need(k===0&&!n(x.linked)&&!n(x.id)&&!n(x.base)&&!n(x.chance)&&!x.used.length&&!n(x.executed)&&!n(x.incident),'bad opening');
   }else if(k===1){
     const stage=stages.get(key);
     need(!forecasts.has(key)&&address(v)&&address(x.pair.old)&&x.pair.old!==v&&n(x.pair.bp)>0&&n(x.pair.bp)<=10000&&
       n(x.election)>0&&n(x.election)<n(x.id)&&n(x.filed)>=opening&&n(x.filed)<=n(x.at)&&n(x.at)<Math.min(END,n(x.deadline))&&
       !n(x.decision)&&!n(x.executed)&&!n(x.through)&&!n(x.incident),'invalid or duplicate prediction');
     need(stage&&!stage.example&&stage.receipt.length&&pair(stage.requested,x.pair)&&n(stage.filed)===n(x.filed)&&
       n(stage.deadline)===n(x.deadline)&&n(stage.chance)===n(x.prior),'stage mismatch');
     const freeze=Math.min(n(x.filed),frozen.get(v)??Infinity);
     frozen.set(v,freeze);
     const m=predict(n(x.prior),n(x.base),v,freeze,updates);
     need(n(x.freeze)===freeze&&m.chance===n(x.chance)&&n(x.band)===m.band&&n(x.hits)===m.hits&&same(x.used,m.ids),'wrong training set or risk');
     forecasts.set(key,{x,entry,model:m});
   }else{
     const f=forecasts.get(key);
     need(k===2&&f&&!known.has(v)&&sameForecast(f.x,x),'outcome without a unique forecast');
     const y=outcome(x,f.entry,raw);
     known.add(v);
     updates.push({id:key,version:v,band:n(x.band),y,at:cert,cert,executed:n(x.executed),incident:y?String(x.incident):null});
   }
   journal.push(entry);parent=await digest(x);last=cert;
 }
 need(journal.length>0,'waiting for the opening receipt');
 if(journal.length===n(h.count))need(updates.length===n(h.releases),'update count mismatch');
 const rows=[];
 for(const r of prior.rows){
   if(r.filed<opening)continue;
   const f=forecasts.get(String(r.id)),x=f?.x;
   if(x)need(n(x.filed)===r.filed&&x.pair.next===r.version&&x.pair.old===r.old&&n(x.pair.bp)===r.bp&&
      (!r.prob[9]||(r.election===n(x.election)&&r.prob[9]===n(x.base)&&r.prob[5]===n(x.prior))),'Phase 16 disagreement');
   const at=f?Math.max(r.reviewed||0,f.entry.cert):0;
   let status=r.status;
   if(!r.reviewed)status='Waiting for Phase 16 evidence';
   else if(!x)status='No learning receipt yet';
   else if(at>=END||at>=n(x.deadline)||r.decision&&at>=r.decision)status='Late learning forecast';
   else if(r.until&&at>=r.until)status='Earlier incident signal';
   const ready=!!(at&&r.ready&&status==='Scored');
   if(ready)need(r.decision&&at<cut&&r.prob.length===10&&r.prob.every(Boolean),'missing paired probability');
   const update=updates.find(z=>z.id===String(r.id));
   if(update&&r.ready)need(update.y===r.y&&String(update.incident||'')===String(r.incident||''),'inconsistent settled label');
   rows.push({...r,model:f?.model??null,prob:[...r.prob,f?.model.chance||0],times:[...r.times,at],
     ready,status,y:ready?r.y:null,incident:ready?r.incident:null,learnedAt:f?.entry.cert??0});
 }
 const unmatched=[...forecasts.keys()].filter(key=>!rows.some(x=>String(x.id)===key));
 if(unmatched.length)issues.push('Waiting for earlier forecast records.');
 return {cut,opening,issues,rows,updates,journal,unmatched,summary:summarize(rows)};
}
