import params from './model.json' with {type:'json'};
import {verify,read,connect,FIT,MODEL} from './api.mjs';
import {timing,visible} from '../hybrid/core.mjs';
import {transition} from '../rapid/core.mjs';
import {START,DAY,END,SETTLE} from '../trial/core.mjs';
export {params};
export const CLOSE=SETTLE+91*DAY, horizons=[7,30,90];
const n=Number,day=DAY;
const same=(a,b)=>a.old===b.old&&a.next===b.next;
export const pct=b=>n(b)?(n(b)/100).toFixed(2)+'%':'Unrated';
export const scoreLabel=(s)=>s===null?'Pending':s.toFixed(8);
export const groups=['Subnet deployment','Boundary nodes','GuestOS election','Standard Engines','Code installation','Membership','HostOS deployment','Other action'];
export const cohort=['New pair','Under two hours','At least two hours','Outside scope'];
export function inspect(x){
 const bad=msg=>{throw Error('Invalid #'+x.id+' '+msg)};
 if(!/^[1-9]\d*$/.test(String(x.id))||!x.title&&!x.action||!x.reason||!x.evidence||!x.prompt||!x.explanation)bad('record');
 const g=n(x.group),c=n(x.cohort),prior=n(x.recentFailure);
 if(g>7||g<0||c<0||c>3||!Number.isInteger(g)||!Number.isInteger(c))bad('group');
 if(prior&&(prior>=n(x.filed)||n(x.filed)-prior>day*30))bad('future history');
 const conflict=x.engine&&['Split changed','Start mismatch','Identical releases'].includes(x.signal);
 const index=g*8+4*Number(!!prior)+2*Number(x.long)+Number(conflict);
 const unavailable=x.action==='Motion'||x.action==='Unclassified action'||x.signal==='Late or closed'||(x.engine&&!conflict&&x.signal!=='Compatible');
 const fit=x.example?params.validation.train:params.live;
 if(index!==n(x.index)||n(x.chance)!==(unavailable?0:fit.table[index])||n(x.roll)!==(c===3?0:fit.roll[c]))bad('forecast');
 let eligible=3;
 if(x.engine){
   if(g!==3)bad('engine group');
   if(!unavailable){
     const a={...x.prior.pair,bp:n(x.prior.pair.bp)},b={...x.requested,bp:n(x.requested.bp)};
     if(x.signal!==transition(a,b))bad('state');
     if(!x.example&&(!n(x.prior.version)||n(x.prior.read)<n(x.seen)||n(x.prior.read)>n(x.issued)||n(x.issued)-n(x.prior.read)>30))bad('registry');
     const elapsed=n(x.prior.changed)?n(x.filed)-n(x.prior.changed):0;
     if(!conflict&&b.bp>(same(a,b)?a.bp:0)&&(!same(a,b)||elapsed>0))eligible=!same(a,b)?0:elapsed<7200?1:2;
   }
 }
 if(c!==eligible)bad('reversal group');
 const guard=x.control==='Support'&&(!n(x.chance)||n(x.chance)>=500||n(x.roll)>=400||n(x.incident)>0)?'Abstain':x.control;
 const s=x.score,ready=n(s.at)&&(x.example||(x.initial===1&&n(x.issued)<n(x.deadline)&&n(s.at)<n(x.deadline)));
 const call=!ready?'Abstain':guard==='Reject'?'Reject':guard==='Support'&&s.stance===0&&s.check===0&&s.risk===0&&s.margin>=20?'Support':'Abstain';
 if(!['Support','Reject','Abstain'].includes(x.control)||x.advice!==guard||x.call!==call)bad('decision');
}
export async function collect(){
 const data=await read(await connect());
 return data;
}
function normalizePair(p){return {...p,bp:n(p.bp)}}
export function observation(x,h,until,events){
 // Require known complete exposure even for positives to avoid reporting easy wins early.
 if(!n(x.roll))return {state:'Outside scope'};
 if(x.status===2&&n(x.decided))return {state:'Rejected'};
 if(n(x.failed))return {state:'Failed'};
 if(!n(x.executed))return {state:'Pending'};
 const start=n(x.executed),end=start+day*until;
 const hit=events.filter(v=>!v.failure&&n(v.at)>start&&n(v.at)<=end&&same(v.pair,x.requested)&&
    n(v.pair.bp)<n(x.requested.bp)).sort((a,b)=>n(a.at)-n(b.at))[0];
 const event=hit?{ref:String(hit.id),hours:Math.round((n(hit.at)-start)/36)/100}:{};
 if(x.example)return {state:hit?'Historical reversal':'Replay',...event};
 if(n(h.through)<end||n(h.clock)<end)return {state:'Following',...event};
 if((n(h.loss)&&n(h.loss)<=end)||h.backlog||h.uncertain.some(id=>BigInt(id)>BigInt(x.id)))return {state:'Incomplete',...event};
 return {state:hit?'Reversed':'No observed reversal',...event};
}
function brier(rows,key,event,baseline){
 let loss=0,base=0,events=0;
 for(const x of rows){
   const target=event(x)?1:0;
   loss+=(x[key]/10000-target)**2;base+=(baseline/10000-target)**2;events+=target;
 }
 const size=rows.length,mean=q=>size?Number((q/size).toFixed(8)):null;
 return {n:size,events,brier:mean(loss),baseline:mean(base),delta:mean(loss-base)};
}
export function summary(all){
 const live=all.filter(x=>!x.example),timely=live.filter(x=>x.timing==='Verified');
 const paired=timely.filter(x=>x.criticTiming==='Verified');
 const decided=paired.filter(x=>x.call!=='Abstain');
 const rateable=timely.filter(x=>x.chance&&x.failureReady);
 const advances=timely.filter(x=>x.roll);
 const follow=horizons.map((days,i)=>{
   const xs=advances.filter(x=>['Reversed','No observed reversal'].includes(x.watch[i].state));
   const reversed=xs.filter(x=>x.watch[i].state==='Reversed');
   return {days,n:xs.length,reversed:reversed.length,distinctEvents:new Set(reversed.map(x=>x.watch[i].ref)).size,
     distinctPairs:new Set(xs.map(x=>x.pair)).size};
 });
 const ready=advances.filter(x=>['Reversed','No observed reversal'].includes(x.watch[0].state));
 const agreement=decided.filter(x=>x.call===(x.outcome==='Rejected'?'Reject':'Support')).length;
 return {seen:live.length,timely:timely.length,paired:paired.length,pending:live.filter(x=>!x.decided).length,
   unverified:live.filter(x=>x.decided&&x.timing!=='Verified').length,
   supported:paired.filter(x=>x.call==='Support').length,rejected:paired.filter(x=>x.call==='Reject').length,
   abstained:paired.length-decided.length,changed:paired.filter(x=>x.call!==x.advice).length,
   agreement,disagreement:decided.length-agreement,follow,
   failure:brier(rateable,'chance',x=>x.outcome==='Failed',params.live.rate),
   reversal:brier(ready,'roll',x=>x.watch[0].state==='Reversed',params.live.rollBase)};
}
export function economic(b){
 if(!n(b?.at)||!n(b.supply)||!n(b.metricsAt))return null;
 return {at:n(b.at),supply:n(b.supply)/1e8,staked:n(b.staked)/1e8,
   locked:n(b.locked)/1e8,share:100*n(b.locked)/n(b.supply),maturity:n(b.maturity)/1e8,
   daily:n(b.rounds)?n(b.paid)/1e8/n(b.rounds):null,pool:n(b.rounds)?n(b.pool)/1e8/n(b.rounds):null};
}
export function changes(b,list,days,cut){
 const a=economic(b);if(!a)return null;
 const t=a.at+days*day;
 const after=list.map(economic).filter(y=>y&&y.at>=t&&y.at<=t+36*3600&&y.at<cut).sort((x,y)=>x.at-y.at)[0];
 return after?{at:after.at,supply:after.supply-a.supply,share:after.share-a.share,
   daily:after.daily===null||a.daily===null?null:after.daily-a.daily}:null;
}
export async function evaluate(data,cut=n(data.h.clock)+1,validator=verify){
 const {items,h}=data,issues=h.issues.filter(Boolean),rows=[];
 if(n(h.opened)<START||n(h.opened)>=END||n(h.finish)!==END||n(h.close)!==CLOSE||
    h.fit!==FIT||h.model!==MODEL||cut>n(h.clock)+1)throw Error('Wrong study window or model');
 if(n(h.missed)||n(h.gaps)||h.backlog||n(h.failedJobs))issues.push('Check scan gaps, missed records or failed jobs.');
 if(n(h.clock)<CLOSE&&n(h.clock)-n(h.lastScan)>(n(h.clock)<END?45:600))issues.push('Observer scan delayed.');
 if(n(h.clock)<CLOSE&&n(h.clock)-n(h.budget.at)>7200)issues.push('Network readings delayed.');
 const events=h.alerts.filter(y=>visible(y.seen,cut)&&visible(y.at,cut));
 const replays=items.filter(x=>x.example&&x.engine&&n(x.executed)).map(x=>({id:x.id,at:x.executed,pair:x.requested}));
 const ids=new Set();
 for(const original of items){
   if(!visible(original.issued,cut))continue;
   const x={...original};
   if(ids.has(String(x.id))||x.example!==(n(x.filed)<n(h.opened))||n(x.filed)>=END)throw Error('Invalid cohort');
   ids.add(String(x.id));
   inspect(x);
   if(!visible(x.observedDecision,cut)||!visible(x.decided,cut))x.decided=0;
   if(!x.decided||!visible(x.resolvedAt,cut)){x.failed=0;x.executed=0}
   if(!visible(x.failed,cut))x.failed=0;
   if(!visible(x.executed,cut))x.executed=0;
   if(x.decided&&x.status===2&&(x.failed||x.executed)||n(x.failed)&&n(x.executed))throw Error('Inconsistent outcome');
   const proof=async slow=>{
     try{const t=await validator(original,slow);return visible(t,cut)?t:0}
     catch{issues.push('Invalid receipt for #'+x.id);return 0}
   };
   const [early,slow]=await Promise.all([proof(false),proof(true)]);
   const ready=visible(x.score.at,cut);
   const outcome=n(x.executed)?'Executed':n(x.failed)?'Failed':!x.decided?'Pending':x.status===2?'Rejected':'Adopted';
   const failureReady=!!(x.decided&&n(x.decided)+7*day<cut&&n(x.failed||x.executed)>=n(x.decided)&&n(x.failed||x.executed)<=n(x.decided)+7*day);
   const watch=horizons.map(days=>observation(x,{...h,clock:Math.min(cut-1,n(h.clock)),through:Math.min(cut-1,n(h.through))},days,x.example?replays:events));
   rows.push({id:String(x.id),example:x.example,engine:x.engine,issued:n(x.issued),filed:n(x.filed),deadline:n(x.deadline),seen:n(x.seen),
     decided:n(x.decided),executed:n(x.executed),failed:n(x.failed),early,slow,timing:timing(x,false,early,cut),
     criticTiming:timing(x,true,slow,cut),reviewed:ready?n(x.score.at):0,
     control:x.control,advice:x.advice,call:ready?x.call:'Pending',critic:ready?['Support','Reject','Abstain'][x.score.stance]:'Pending',
     group:n(x.group),chance:n(x.chance),cohort:n(x.cohort),roll:n(x.roll),pair:x.engine?x.requested.old+'/'+x.requested.next:'',
     outcome,failureReady,watch,economy:horizons.map(d=>changes(x.budget,h.daily,d,cut))});
 }
 return {rows,totals:summary(rows),issues};
}
