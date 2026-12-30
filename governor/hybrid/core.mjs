import {START,END,SETTLE} from '../trial/core.mjs';
import {verify} from './api.mjs';
import {transition,packet} from '../rapid/core.mjs';
export const question='Review a Standard Engine transition.';
export const visible=(value,cut)=>Number(value)>0&&Number(value)<cut;
export function scenario(b,{days=365,reduce=50,unlock=25,exit=25}={}){
 if(!b?.at||!Number(b.at)||!Number(b.supply)||!Number(b.metricsAt))return null;
 if(![days,reduce,unlock,exit].every(Number.isInteger)||days<1||days>365||[reduce,unlock,exit].some(v=>v<0||v>100))throw Error('Invalid scenario');
 const units=n=>Number(n)/1e8;
 const pool=units(b.pool),distributed=units(b.paid),locked=units(b.locked),supply=units(b.supply);
 const rounds=Number(b.rounds);
 const scale=rounds?days*reduce/100/rounds:null;
 return {days,reduce,unlock,exit,pool,distributed,locked,supply,rounds,
   staked:units(b.staked),accrued:units(b.maturity),availableDifference:scale===null?null:pool*scale,
   distributionDifference:scale===null?null:distributed*scale,
   unlocked:locked*unlock/100,lockedRemaining:locked*(100-unlock)/100,
   releasedSupplyPercent:locked*unlock/supply,
   // A hypothetical bloc keeps its voting power. Only other participants withdraw.
   blocShare:100*10/(10+90*(1-exit/100))};
}
export function raw(x){
 if(!Number(x.score.at))return 'Pending';
 return (x.engine?['Compatible','Conflict','Abstain']:['Support','Reject','Abstain'])[x.score.stance];
}
export function disposition(x){
 if(!Number(x.score.at)||(!x.example&&(x.initial!==1||Number(x.score.at)>=Number(x.deadline)||Number(x.issued)>=Number(x.deadline))))return 'Abstain';
 if(x.control==='Reject')return 'Reject';
 const s=x.score;
 return x.control==='Support'&&s.stance===0&&s.risk===0&&s.check===0&&s.margin>=20?'Support':'Abstain';
}
export function timing(x,model,time,cut){
 if(x.example)return 'Replay';
 const issue=Number(model?x.score.at:x.issued),deadline=Number(x.deadline),decided=Number(x.decided);
 if(x.initial!==1||!deadline||Number(x.seen)<Number(x.filed)||Number(x.issued)<Number(x.seen))return 'Closed or unclear';
 if(!visible(issue,cut))return 'Pending review';
 if(issue<Number(x.issued)||issue>=deadline||(visible(decided,cut)&&issue>=decided))return 'Late review';
 if(!visible(time,cut)||time<issue)return 'Unverified';
 if(time>=deadline||(visible(decided,cut)&&time>=decided))return 'Late receipt';
 return visible(decided,cut)?'Verified':'Awaiting decision';
}
export function inspect(x){
 const fail=m=>{throw Error('Invalid #'+x.id+' · '+m)};
 if(!/^[1-9]\d*$/.test(String(x.id))||!['Support','Abstain','Reject'].includes(x.control)||x.call!==disposition(x))fail('decision');
 if(!x.reason||!x.request||!x.facts||!x.context||!x.evidence||!x.explanation||!x.source)fail('missing evidence');
 if(!x.engine)return;
 const a={...x.prior.pair,bp:Number(x.prior.pair.bp)},b={...x.requested,bp:Number(x.requested.bp)};
 const withheld=['Concurrent','Unknown','Late or closed'].includes(x.signal);
 if(x.prompt!==question||x.evidence!==packet(withheld?null:a,b))fail('case evidence');
 if(!withheld){
   if(x.signal!==transition(a,b))fail('rule');
   if(!x.example&&(!Number(x.prior.version)||Number(x.prior.read)<Number(x.seen)||Number(x.prior.read)>Number(x.issued)||
      Number(x.issued)-Number(x.prior.read)>30))fail('registry freshness');
 }
 const continuation=x.signal==='Compatible'&&a.old===b.old&&a.next===b.next&&a.bp>0&&a.bp<10000&&b.bp>a.bp&&b.bp-a.bp<=2000&&
   Number(x.prior.changed)>0&&Number(x.filed)-Number(x.prior.changed)>=7200&&b.bp%100===0&&
   x.title==='Update '+b.bp/100+'% of Cloud Engines to replica version '+b.next.slice(0,7);
 if(x.control!==(withheld?'Abstain':x.signal!=='Compatible'?'Reject':continuation?'Support':'Abstain'))fail('scope');
}
export function totals(rows){
 const live=rows.filter(x=>!x.example);
 const known=live.filter(x=>x.timing==='Verified'),paired=known.filter(x=>x.ruleTiming==='Verified');
 const directional=known.filter(x=>x.call!=='Abstain');
 const agree=directional.filter(x=>x.call===(x.outcome==='Rejected'?'Reject':'Support'));
 const actions=known.filter(x=>x.engine&&['Failed','Executed'].includes(x.outcome));
 return {observed:live.length,verified:known.length,paired:paired.length,
   changed:paired.filter(x=>x.call!==x.control).length,
   supported:known.filter(x=>x.call==='Support').length,rejected:known.filter(x=>x.call==='Reject').length,
   abstained:known.length-directional.length,agreement:agree.length,disagreement:directional.length-agree.length,
   pending:live.filter(x=>x.outcome==='Pending').length,unconfirmed:live.filter(x=>x.outcome!=='Pending'&&x.timing!=='Verified').length,
   engineResolved:actions.length,failed:actions.filter(x=>x.outcome==='Failed').length,
   detected:actions.filter(x=>x.outcome==='Failed'&&x.raw==='Conflict').length,
   falseAlarms:actions.filter(x=>x.outcome==='Executed'&&x.raw==='Conflict').length,
   failedSupports:known.filter(x=>x.call==='Support'&&x.outcome==='Failed').length};
}
export async function evaluate(data,cut=Number(data.h.clock)+1,validator=verify){
 const {h,items}=data;
 if(Number(h.opened)<START||Number(h.opened)>=END||Number(h.finish)!==END||Number(h.close)!==SETTLE)throw Error('Study window changed');
 const issues=h.issues.filter(Boolean),rows=[];
 if(h.missed||h.gaps||h.backlog||h.failedJobs)issues.push('Coverage gaps or failed jobs. Inspect the observer counters.');
 if(Number(h.clock)<END&&Number(h.clock)-Number(h.lastScan)>45)issues.push('Latest successful scan is delayed.');
 if(Number(h.clock)<END&&Number(h.clock)-Number(h.budget.at)>7200)issues.push('Economic readings are delayed.');
 for(const x of items){
   if(!x.example&&!visible(x.seen,cut))continue;
   if(x.example!==(Number(x.filed)<Number(h.opened))||Number(x.filed)>=END)throw Error('Wrong cohort');
   inspect(x);
   const get=async slow=>{
     try{const t=await validator(x,slow);return visible(t,cut)?t:0}
     catch{issues.push('Invalid receipt for #'+x.id);return 0}
   };
   const [early,slow]=await Promise.all([get(false),get(true)]);
   const ready=visible(x.score.at,cut),first=visible(x.issued,cut);
   const outcome=visible(x.executed,cut)?'Executed':visible(x.failed,cut)?'Failed':!visible(x.decided,cut)?'Pending':x.status===2?'Rejected':'Adopted';
   rows.push({id:String(x.id),example:x.example,engine:x.engine,filed:Number(x.filed),seen:Number(x.seen),
     issued:first?Number(x.issued):0,reviewed:ready?Number(x.score.at):0,deadline:Number(x.deadline),decided:visible(x.decided,cut)?Number(x.decided):0,
     early,slow,ruleTiming:timing(x,false,early,cut),timing:timing(x,true,slow,cut),
     control:first?x.control:'Pending',raw:ready?raw(x):'Pending',call:ready?x.call:'Pending',outcome});
 }
 return {rows,totals:totals(rows),issues};
}
