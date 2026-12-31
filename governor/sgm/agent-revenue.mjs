// Deterministic economic checks stay separate from both raw LLM heads.
import {plans,fields,cases,rowAt,annual,opening} from '../revenue/replay.mjs';
export function reviewRevenue(row){
 if(row.valid===-1)return 'Hold · infeasible fixed conversion rate';
 if(!row.valid)return 'Hold · seller constraint';
 if(row.shortfall>0)return 'Hold · operating shortfall';
 if(row.yearsDown<20)return 'Hold · missed annual deflation';
 return 'Defer · independent evidence required';
}
// This check can veto an unsafe draft or require proof. It can never authorize action.
export function reconcile({supply,issued,burn,close,receipts,refunds,paid,retired,reserve}){
 const all=[supply,issued,burn,close,receipts,refunds,paid,retired,reserve];
 if(!all.every(v=>v==null||Number.isSafeInteger(v)&&v>=0))return 'Hold';
 if(all.slice(0,4).every(v=>v!=null)&&BigInt(supply)+BigInt(issued)!==BigInt(close)+BigInt(burn))return 'Hold';
 if(all.slice(4).every(v=>v!=null)&&BigInt(receipts)!==BigInt(refunds)+BigInt(paid)+BigInt(retired)+BigInt(reserve))return 'Hold';
 return all.some(v=>v==null)?'Defer':'Defer to reviewers';
}
export function coverage(study){
 // Secondary diagnostic over frozen rows. No scenario probabilities.
 return plans.map(plan=>{
  const passed=[],missed=[];
  for(let w=0;w<cases.length;w++){
   const r=rowAt(study,w,plan.id);
   (r.valid===1&&!r.shortfall&&r.yearsDown===20?passed:missed).push(w);
  }
  return {...plan,passed,missed};
 }).sort((a,b)=>b.passed.length-a.passed.length||a.fee-b.fee||a.id-b.id);
}
export function exportPlans(study){
 const lines=[['scenarioIndex','scenario','id','productIndex','feeUSD','retireSurplus',...fields]];
 for(const [w,grid] of study.rows.entries())for(const p of plans)lines.push([w,cases[w][0],p.id,p.product,p.fee,p.route,...grid[p.id]]);
 return lines.map(row=>row.join(',')).join('\r\n')+'\r\n';
}
export function exportYears(w,id){
 const rows=annual(w,id);
 const keys=['year','exit','stake','current','earned','unpaid','old','change','matchedClaims','exitClaims'];
 return [['scenarioIndex','id','openingSupply',...keys],...rows.map(r=>[w,id,opening.supply,...keys.map(k=>r[k])])]
  .map(row=>row.join(',')).join('\r\n')+'\r\n';
}
