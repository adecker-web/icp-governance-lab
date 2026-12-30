const count=(a,f)=>a.filter(f).length;
const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export const afterVeto=x=>!x.eligible?'Unknown':x.plan.call==='Hold'?'Hold':x.calls[0]==='Rejected'?'Veto':x.calls[0]==='Adopted'?'Proceed':'Waiting';
export function summarize(rows){
 const live=rows.filter(r=>r.eligible),scored=live.filter(r=>r.ready);
 if(live.some(x=>!x.plan||x.plan.strict==='Proceed'||x.plan.members.length!==7||!x.decision)||
   scored.some(x=>!x.executed||x.failed||x.calls[0]!=='Adopted'||![0,1].includes(x.y)||x.y&&!x.incident))
   throw Error('Incomplete router comparison');
 const wait=live.filter(x=>x.committed).map(x=>x.decision-x.committed);
 const costs=live.filter(x=>x.instructions!=null).map(x=>x.instructions);
 const results=['Checks','Phase 19 AI','Seven reviewers','Panel + simulated veto'].map((label,k)=>{
   const go=x=>(k<2?x.calls[k+1]:k===2?x.plan.call:afterVeto(x))==='Proceed';
   const missed=x=>go(x)&&x.y===1;
   return {label,proceed:count(live,go),stop:count(live,x=>!go(x)),
     misses:count(scored,missed),incidents:new Set(scored.filter(missed).map(x=>x.incident)).size,
     holds:count(scored,x=>!go(x)&&!x.y),failed:count(live,x=>go(x)&&x.failed)};
 });
 return {seen:rows.length,n:live.length,scored:scored.length,events:count(scored,x=>x.y),
   incidents:new Set(scored.filter(x=>x.y).map(x=>x.incident)).size,releases:new Set(scored.map(x=>x.version)).size,
   sealed:count(rows,x=>!!x.committed),waiting:count(rows,x=>x.committed&&!x.revealed),
   changed:count(live,x=>x.calls[2]!==x.plan.call),vsChecks:count(live,x=>x.calls[1]!==x.plan.call),
   split:count(live,x=>x.plan.approvals>0&&x.plan.approvals<7),sensitive:count(live,x=>new Set(x.alternatives).size>1),
   vetoes:count(live,x=>afterVeto(x)==='Veto'),strictHolds:count(live,x=>x.plan.strict==='Hold'),
   deferred:count(live,x=>x.plan.strict==='Defer'),wait:mean(wait),instructions:mean(costs),results};
}
export function csv(rows){
 const header=['sample','proposal','revision','filed_utc','commit_utc','nns_decision_utc','reveal_utc','omitted_id','approvals',
   'approving_families','panel','eligibility','reason','nns','checks','phase19_ai','after_veto','seven_day_reversal',
   'incident','policy_instructions','status',...Array.from({length:8},(_,j)=>'reviewer_'+(j+1)),'proceed_rotations'];
 const fields=rows.map(x=>{
   const p=x.plan;
   return [x.example?'replay':'live',x.id,x.version,x.filed,x.committed,x.decision||'',x.revealed,p?x.omit+1:'',
     p?.approvals,p?.support,p?.call,p?.strict,p?.reason,...x.calls.slice(0,3),afterVeto(x),x.y,x.incident,x.instructions,x.status,
     ...Array.from({length:8},(_,k)=>!p?'':k===x.omit?'Reserve':p.votes[p.members.indexOf(k)]?'Proceed':'Hold'),
     p?count(x.alternatives,y=>y==='Proceed'):''];
 });
 const escape=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 return [header,...fields].map(row=>row.map(escape).join(',')).join('\r\n')+'\r\n';
}
