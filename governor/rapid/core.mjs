import {END,SETTLE,START} from '../trial/core.mjs';
import {verify} from './api.mjs';
export const compatible='Compatible',conflict='Conflict',abstain='Abstain';
export const eligible=x=>['Split changed','Start mismatch','Identical releases',compatible].includes(x.signal);
export const rule=x=>eligible(x)?(x.signal===compatible?compatible:conflict):abstain;
export function opinion(x){
 const s=x.score;
 if(!eligible(x)||!Number(s.at)||s.margin<20||s.risk!==0)return abstain;
 if(s.stance===1&&s.check===5)return conflict;
 if(s.stance===0&&s.check===0)return compatible;
 return abstain;
}
export function project(econ,cut,available=false){
 const rounds=Number(econ?.reward.rounds_since_last_distribution[0]);
 if(!Number.isSafeInteger(rounds)||rounds<1||!econ.supply||!Number.isInteger(cut)||cut<0||cut>100)return null;
 const daily=Number(available?econ.reward.total_available_e8s_equivalent:econ.reward.distributed_e8s_equivalent)/1e8/rounds;
 const baseline=daily*365,change=baseline*cut/100;
 return {daily,baseline,change,remainder:baseline-change,percent:change*1e10/Number(econ.supply),rounds};
}
export function test(x,slow,certTime,cutoff){
 const at=Number(slow?x.score.at:x.issued),deadline=Number(x.deadline),decision=Number(x.decided);
 if(x.example)return 'Replay';
 if(x.initial!==1||!deadline||x.filed>x.seen||x.seen>x.issued||x.prior.read<x.seen||
   x.prior.read>x.issued||!x.prior.version||!eligible(x))return 'Unscored';
 if(!at||at>=cutoff)return 'Missing';
 if(at<Number(x.issued)||at>=deadline||(decision&&at>=decision))return 'Late';
 if(!certTime||certTime<at||certTime>=cutoff)return 'No proof';
 if(certTime>=deadline||(decision&&certTime>=decision))return 'Late proof';
 if(!decision||decision>=cutoff)return 'Pending';
 return 'Verified';
}
const num=Number;
export function summarize(rows){
 const live=rows.filter(r=>!r.example);
 const count=(k,call)=>{
   const onTime=live.filter(r=>r[k]==='Verified'),known=onTime.filter(r=>['Failed','Executed'].includes(r.outcome));
   const flags=known.filter(r=>r[call]===conflict),failures=known.filter(r=>r.outcome==='Failed');
   return {verified:onTime.length,resolved:known.length,flags:flags.length,failures:failures.length,
     hits:flags.filter(r=>r.outcome==='Failed').length,falseAlarms:flags.filter(r=>r.outcome==='Executed').length,
     missed:failures.filter(r=>r[call]!==conflict).length,abstentions:known.filter(r=>r[call]===abstain).length};
 };
 const paired=live.filter(r=>r.ruleTiming==='Verified'&&r.modelTiming==='Verified'&&['Executed','Failed'].includes(r.outcome));
 return {engine:live.length,rule:count('ruleTiming','rule'),model:count('modelTiming','model'),paired:paired.length,
   disagreements:paired.filter(r=>r.model!==abstain&&r.model!==r.rule).length,
   pending:live.filter(x=>x.outcome==='Pending').length,actualFailures:live.filter(r=>r.outcome==='Failed').length};
}
export async function evaluate({h,items},cutoff=num(h.clock)+1,check=verify){
 if(h.finish!==BigInt(END)||h.close!==BigInt(SETTLE)||num(h.opened)<START||num(h.opened)>=END)throw Error('Trial window mismatch');
 const rows=[],issues=h.issues.filter(Boolean);
 if(h.gaps||h.missed||h.backlog||h.failedJobs)issues.push('Collection gaps or failed jobs. Coverage may be incomplete.');
 if(num(h.clock)<END&&num(h.clock-h.lastScan)>45)issues.push('Delayed NNS scan.');
 if(num(h.clock)<END&&num(h.clock-h.registry.read)>180)issues.push('Registry data delayed.');
 const live=items.filter(x=>!x.example&&num(x.seen)<cutoff);
 for(const x of items){
   if(!x.engine||(!x.example&&num(x.seen)>=cutoff))continue;
   if(x.example!==(x.filed<h.opened)||(!x.example&&x.filed>=h.finish))throw Error('Inconsistent trial assignment');
   const timestamps=[];
   for(const slow of [false,true]){
     try{timestamps.push(await check(x,slow))}catch{issues.push('Unverified receipt for #'+x.id);timestamps.push(0)}
   }
   const known=v=>num(v)>0&&num(v)<cutoff;
   const outcome=known(x.executed)?'Executed':known(x.failed)?'Failed':!known(x.decided)?'Pending':x.status===2?'Rejected':'Adopted';
   const [fast,slow]=timestamps;
   const modelReady=known(x.score.at);
   rows.push({id:String(x.id),example:x.example,title:x.title,outcome,
     signal:known(x.issued)?x.signal:'Pending',rule:known(x.issued)?rule(x):abstain,model:modelReady?opinion(x):abstain,
     raw:modelReady?['Compatible','Conflict','Abstain'][x.score.stance]:'Pending',
     ruleTiming:test(x,false,fast,cutoff),modelTiming:test(x,true,slow,cutoff),
     ruleProof:known(fast)?fast:0,modelProof:known(slow)?slow:0,
     filed:num(x.filed),seen:num(x.seen),issued:known(x.issued)?num(x.issued):0,reviewed:modelReady?num(x.score.at):0,
     decided:known(x.decided)?num(x.decided):0,deadline:num(x.deadline)});
 }
 return {rows,issues,totals:summarize(rows),observed:live.length,hashFlags:live.filter(x=>x.signal==='Digest mismatch'&&num(x.issued)<cutoff).map(x=>String(x.id))};
}
export function transition(a,b){
 const valid=x=>x&&[x.old,x.next].every(h=>/^[a-f0-9]{40}$/.test(h))&&Number.isInteger(x.bp)&&x.bp>=0&&x.bp<=10000;
 if(!valid(a)||!valid(b)||a.next===a.old)return 'Unknown';
 if(b.old===b.next)return 'Identical releases';
 if(a.old===b.old&&a.next===b.next)return compatible;
 if(a.bp!==0&&a.bp!==10000)return 'Split changed';
 return b.old===(a.bp===0?a.old:a.next)?compatible:'Start mismatch';
}
export function packet(a,b){
 if(transition(a,b)==='Unknown')return 'Engine deployment. Registry state, release pair or concurrency could not be verified.';
 const alias=s=>s===a.old?'A':s===a.next?'B':s===b.old?'C':'D';
 return 'Engine deployment. Registry pair A to B. Current fleet '+(a.bp===0?'A':a.bp===10000?'B':'split')+
   '. Requested pair '+alias(b.old)+' to '+alias(b.next)+'. Verify the transition.';
}
