import {systems} from './model.mjs';
export const permits=v=>v==='Adopted'||v==='Proceed';
const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
const count=(xs,f)=>xs.filter(f).length;
export function summarize(rows){
 const live=rows.filter(x=>x.eligible),settled=live.filter(x=>x.decision),scored=settled.filter(x=>x.ready);
 if(rows.some(x=>x.ready&&(!x.eligible||!x.decision||!x.executed||x.failed||x.calls[0]!=='Adopted'||
   ![0,1].includes(x.y)||x.y&&!x.incident)))throw Error('Invalid rollout outcome');
 const results=systems.map((label,i)=>{
   const go=x=>permits(x.calls[i]),miss=x=>x.y===1&&go(x);
   const proceed=count(settled,go);
   return {label,proceed,stop:settled.length-proceed,
     disagreements:count(settled,x=>go(x)!==permits(x.calls[0])),
     misses:count(scored,miss),missedIncidents:new Set(scored.filter(miss).map(x=>x.incident)).size,
     holds:count(scored,x=>!x.y&&!go(x)),failed:count(settled,x=>x.failed&&go(x))};
 });
 const waits=settled.map(x=>x.wait).filter(v=>v!=null);
 const costs=live.map(x=>x.instructions).filter(v=>v!=null);
 return {seen:rows.length,eligible:live.length,missing:rows.length-live.length,settled:settled.length,
   pending:live.length-settled.length,scored:scored.length,events:count(scored,x=>x.y===1),
   incidents:new Set(scored.filter(x=>x.y).map(x=>x.incident)).size,releases:new Set(scored.map(x=>x.version)).size,
   rejected:count(settled,x=>x.calls[0]==='Rejected'),failed:count(settled,x=>!!x.failed),
   vetoes:count(settled,x=>x.calls[3]==='Veto'),waiting:count(live,x=>x.calls[3]==='Waiting'),
   changes:count(settled,x=>x.calls[1]!==x.calls[2]),waitN:waits.length,wait:mean(waits),
   measured:costs.length,instructions:mean(costs),results};
}
export function outcome(x){
 if(x.calls[0]==='Rejected')return 'Rejected · unobserved';
 if(x.failed)return 'Execution failed';
 if(x.ready)return x.y?'Reversed':'No observed reversal';
 if(!x.eligible)return x.status;
 if(x.executed)return 'In follow-up';
 return x.decision?'Awaiting execution':'Awaiting decision';
}
export function csv(rows){
 const header=['set','proposal','revision','filed_utc_seconds','certificate_utc_seconds','nns_decision_utc_seconds',
   'execution_utc_seconds','failure_utc_seconds','start_bp','target_bp','rules_bp','blend_bp','advance_reviews','guard',
   'nns','checks','ai','simulated_veto','reason','eligible','proxy_wait_seconds','policy_instructions','seven_day_reversal','incident','status'];
 const fields=rows.map(x=>[x.example?'replay':'live',x.id,x.version,x.filed,x.at||'',x.decision||'',x.executed||'',x.failed||'',
   x.start,x.target,x.input?.control,x.input?.chance,x.input?.votes.filter(v=>v===0).length,x.input?.guard,...x.calls,
   x.plan?.reason,x.eligible,x.wait,x.instructions,x.y,x.incident,outcome(x)]);
 const escape=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 return [header,...fields].map(row=>row.map(escape).join(',')).join('\r\n')+'\r\n';
}
