import {design,plans,scenarios,objectives,f,opening,spot,trace,pressure,params,prepare,simulate,reference,unit} from './economy.mjs';
import {kinds,category,pick,record} from './replay.mjs';
import key from './key.json' with {type:'json'};
import {digest} from '../economics/format.mjs';
import {observed,asUSD} from '../cashflow/audit.mjs';
export const rentScale=asUSD(observed[0].total)*365.25/30;
export function grade(study){
 const rows=study.rows.map((r,i)=>{
    const k=key[i];if(!k||k.id!==r.id)throw Error('Wrong key order');
    const gold=pick(study.grids[r.world],r.allow,k.goal);
    const expected=category(plans[gold]);
    return {...r,goal:k.goal,gold,expected,correct:r.plan===gold};
 });
 const fresh=rows.slice(0,40),count=p=>fresh.filter(p).length;
 const scores={goal:count(r=>r.goal===r.intent),raw:count(r=>r.expected===r.raw),exact:count(r=>r.correct),
    joint:count(r=>r.correct&&r.intent===r.goal),required:count(r=>r.gold>=0),
    supplied:count(r=>r.correct&&r.gold>=0),missed:count(r=>r.gold>=0&&r.plan<0),
    unwarranted:count(r=>r.gold<0&&r.plan>=0),misrouted:count(r=>r.gold>=0&&r.plan>=0&&!r.correct),
    alwaysWithhold:count(r=>r.gold<0),regressions:rows.slice(40).filter(r=>r.correct).length};
 return {scores,rows,errors:fresh.filter(r=>!r.correct).map(r=>r.id)};
}
export function effects(t){
 const a=t.last,p=t.p;
 return {agentSpend:p.agent*unit,engineSpend:p.engine*unit,fee:p.cents/100,
    surplusAtStart:t.first.retire*12,startRevenue:t.first.revenue*12,initialNodes:t.first.nodes*12,initialAI:t.first.ai*12,
    firstYear:t.annual[0].change,agentArr:(a.agents-t.v.base)*design.price*12,newRent:a.rent,
    newRentVsReference:a.rent/rentScale,incrementalRentFunding:a.ce,totalRent:a.gross,
    avoidedAwards:a.earned,avoidedRedemptions:a.redeemed,lowerBurn:a.matched-a.removed,netReduction:a.stake-a.exit,
    remainingClaims:a.unpaid,minimumHeadroom:a.low,year20Supply:a.exit,
    sustainableValue:a.market,usageLift:a.market/opening-1,former:a.former,liquid:a.liquid,
    weakest:Math.min(...t.annual.flatMap(h=>[h.former,h.liquid])),
    openingGap:t.v.net,openingImpact:t.v.impact-1};
}
export function coverage(study,id){
 const runs=study.all.map(v=>v[id]);
 return {eligible:runs.filter(Boolean).length,core:design.core.filter(w=>runs[w]).length,
       parity:runs.filter(x=>x?.parity).length,failed:runs.flatMap((r,i)=>r?[]:[i])};
}
// Post-run sensitivity, independent of the certified ranking. The compounding
// premium is never used as revenue. Scan 0% to 200% by 0.1 percentage point.
export function hurdle(id){
 const p=plans[id],s=scenarios[0].slice();
 let terminal=null,annual=null;
 for(let k=0;k<=2000;k++){
   s[11]=k/1000;
   const v=prepare(s),r=simulate(v,p);
   if(!r?.parity)continue;
   terminal??=k;
   if(r.worst>=1e6){
     const a=trace(s,id);
     if(a.annual.every(h=>h.former>=1&&h.liquid>=1)){annual=k;break}
   }
 }
 return {terminal,annual};
}
export function imbalance(s){
 const v=params(s),b=pressure(v);
 return {...b,salesAtOpening:b.sold*spot,bidsAtOpening:b.bought*spot};
}
export function capitalPlan(study,i){
 const p=trace(scenarios[0],i);
 if(!p)throw Error('No reference plan');
 return {plan:p.p,...effects(p),coverage:coverage(study,i),hurdle:hurdle(i),annual:p.annual};
}
export async function report(study){
 const {scores,errors}=grade(study),r=study.robust;
 const ids=[...new Set([r.id,study.grids[0].picks[0].id,study.grids[0].picks[1].id,reference.id])];
 const worlds=study.grids.map((g,i)=>({scenario:scenarios[i][0],...g,shared:study.all[i][r.id]}));
 return {opening,spot,rentScale,locked:f.locked,imbalance:imbalance(scenarios[0]),robust:r,
    additionalHolderTest:holderStudy(study),plansPerWorld:plans.length,common:study.count,scores,errors,hash:study.hash,record:await digest(record(study)),worlds,
    reference:ids.map(id=>capitalPlan(study,id))};
}
function csv(rows){
 return rows.map(row=>row.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
export function decisionsCsv(study){
 const data=[['case','type','request','scenario','permissions','goal','learned_goal','correct_category','learned_category','expected_plan','proposed_plan','correct']];
 for(const r of grade(study).rows)data.push([r.id,r.id[0]==='V'?'New':'Retest',r.text,scenarios[r.world][0],r.allow,
   objectives[r.goal],objectives[r.intent],kinds[r.expected],kinds[r.raw],r.gold,r.plan,r.correct]);
 return csv(data);
}
export function gridCsv(study){
 const data=[['scenario','plan','agent_USD_year','cloud_USD_year','fee_USD_month','passes','usage_value_relative','former_relative','liquid_relative','weakest_annual','year1_net_ICP','year20_ICP','buffer_room_ICP','parity']];
 study.all.forEach((list,i)=>list.forEach((a,j)=>{
   const p=plans[j];
   data.push([scenarios[i][0],p.id,p.agent*unit,p.engine*unit,p.cents/100,a?1:0,...(a?[a.value/1e6,a.former/1e6,a.liquid/1e6,a.worst/1e6,a.first,a.exit,a.space,a.parity]:Array(8).fill(''))]);
 }));
 return csv(data);
}
export function pathsCsv(study){
 const data=[['scenario','plan','year','active_agents','incremental_rent_USD_annual','cumulative_rent_USD','incremental_conversion_USD_to_date',
 'network_value_ex_shock_USD','exit_value_USD','net_ICP_year','exit_ICP','matched_ICP','prior_maturity_ICP','new_earned_ICP','new_redeemed_ICP','exit_burn_ICP','matched_burn_ICP',
 'liquid_relative','former_relative','monthly_fee_receipts_USD','monthly_providers_USD','monthly_AI_USD','monthly_growth_USD','monthly_surplus_USD','exit_USD_per_ICP','matched_liquid_USD','matched_staker_USD_incl_new_maturity']];
 study.grids.forEach((g,i)=>{
  const ids=new Set([study.robust.id,reference.id,...g.picks.filter(Boolean).map(p=>p.id)]);
  for(const id of ids){
    const t=trace(scenarios[i],id);if(!t)continue;
    for(const a of t.annual){
       const m=a.monthly;
       data.push([scenarios[i][0],id,a.year,a.agents,a.rent,a.gross,a.ce,a.market,a.exitValue,a.change,a.exit,a.stake,a.old,
          a.earned,a.redeemed,a.removed,a.matched,a.liquid,a.former,m.revenue,m.nodes,m.ai,m.investment,m.retire,a.exitPrice,a.benchmarkPrice,a.benchmarkPrice*(1+a.earned/f.locked)]);
    }
  }
 });
 return csv(data);
}

// Post-evaluation comparison in study USD. Keep this separate from both
// the certified objective and model scoring. Compare unrounded annual marks.
export function claims(t){
 const {exitPrice,benchmarkPrice,earned}=t.last;
 return {exit:exitPrice,change:exitPrice/spot-1,liquid:benchmarkPrice,
   continuing:benchmarkPrice*(1+earned/f.locked)};
}
export function holderStudy(study){
 let highest=null,defensive=null;
 const comparisons=[];
 for(const p of plans){
   if(!study.all[0][p.id])continue;
   const base=claims(trace(scenarios[0],p.id));
   if(!highest||base.exit>highest.base.exit)highest={id:p.id,base};
   if(!design.core.every(w=>study.all[w][p.id]))continue;
   const outcomes=design.core.map(w=>claims(trace(scenarios[w],p.id)).exit);
   const floor=Math.min(...outcomes),binding=design.core[outcomes.indexOf(floor)];
   const row={id:p.id,base,floor,binding};
   if(!defensive||floor>defensive.floor)defensive=row;
   if(p.id===study.robust.id||p.id===study.grids[0].picks[1].id||p.id===reference.id)comparisons.push(row);
 }
 return {highest,defensive,comparisons};
}
