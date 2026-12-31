import {worlds,trace,target,unit,plans,objectives,opening,anchor,floor,vector} from './economy.mjs';
import {kinds,pick,category,record} from './replay.mjs';
import key from './key.json' with {type:'json'};
import {digest} from '../economics/format.mjs';
import {rentScale} from '../valuation35/analysis.mjs';
export {rentScale};
export function grade(study){
 const rows=study.rows.map((r,i)=>{
    const k=key[i];if(!k||k.id!==r.id)throw Error('Wrong key order');
    const gold=pick(study.grids[r.world],r.allow,k.goal);
    const expected=category(plans[gold]);
    return {...r,goal:k.goal,gold,expected,correct:r.plan===gold};
 });
 const fresh=rows.slice(0,50),count=p=>fresh.filter(p).length;
 const scores={goal:count(r=>r.goal===r.intent),raw:count(r=>r.expected===r.raw),exact:count(r=>r.correct),
    joint:count(r=>r.correct&&r.intent===r.goal),required:count(r=>r.gold>=0),
    supplied:count(r=>r.correct&&r.gold>=0),missed:count(r=>r.gold>=0&&r.plan<0),
    unwarranted:count(r=>r.gold<0&&r.plan>=0),misrouted:count(r=>r.gold>=0&&r.plan>=0&&!r.correct),
    alwaysWithhold:count(r=>r.gold<0),regressions:rows.slice(50).filter(r=>r.correct).length};
 return {scores,rows,errors:fresh.filter(r=>!r.correct).map(r=>r.id)};
}

export function summary(t){
 const a=t.last,v=t.v,p=t.p;
 const eligibleSales=a.agents*1200+a.rent;
 const demand=a.attributed/a.shared,confidence=a.risk/a.shared;
 const matched=anchor.last.market,required=target*a.shared;
 const minShare=a.added?Math.max(0,(target*(matched+a.added)-a.risk)/((1+target)*a.added)):null;
 const gap=Math.max(0,required-a.attributed);
 const minBp=v.spread*1e4*gap/(opening+gap);
 const floorAnniversary=Math.min(...t.annual.map((r,i)=>r.price/(anchor.annual[i].exitPrice/anchor.annual[i].former)));
 return {plan:p,agentBudget:p.agent*unit,cloudBudget:p.cloud*unit,extraBudget:p.total*unit,
  extraAgents:a.agents,extraRent:a.rent,scale:a.rent/rentScale,eligibleSales,uniqueSales:v.unique*eligibleSales,
  demand,confidence,riskValue:a.risk,attributedValue:a.attributed,exitValue:a.exit,controlValue:a.shared,
  premium:a.premium,required,minShare,minBp,additionalValue:a.risk+a.attributed,missing:Math.max(0,required-a.attributed-a.risk),
  price:a.price,former:a.former,liquid:a.liquid,original:a.price/floor,
  firstFormer:t.annual[0].former,firstICP:t.annual[0].change,firstBudget:t.first.retire*12,
  weakest:Math.min(...t.annual.map(r=>r.former)),floorAnniversary,
  low:a.low,netReduction:a.hSupply-a.e,meetsPremium:!!(t.result.flags&1),parity:!!(t.result.flags&2),
  both:(t.result.flags&3)===3,allAnniversaries:t.result.flags===7};
}
export function leastProtected(list){
 let best=null;
 for(const a of list){
   if(!a||!(a.flags&2))continue;
   const x=plans[a.id].total,y=best?plans[best.id].total:Infinity;
   if(x<y||(x===y&&a.price>best.price))best=a;
 }
 return best;
}
export function robustness(study){
 const rows=[];
 for(const p of plans){
    const runs=study.all.map(list=>list[p.id]);
    if(runs.some(r=>!r))continue;
    const minimum=Math.min(...runs.map(r=>r.price));
    const weakest=Math.min(...runs.map(r=>r.former));
    const both=runs.filter(r=>(r.flags&3)===3).length;
    rows.push({id:p.id,minimum,weakest,both,binding:runs.findIndex(r=>r.price===minimum)});
 }
 rows.sort((a,b)=>b.minimum-a.minimum||b.weakest-a.weakest||a.id-b.id);
 return {count:rows.length,leader:rows[0],maxSuccesses:Math.max(...rows.map(r=>r.both))};
}
// Additional sensitivity at the dashboard's one-basis-point resolution.
// No extra campaign. Only the required net rate changes over ten years.
export function riskAlone(){
 let premiumOnly=null,both=null;
 for(let bp=0;bp<=400;bp++){
    const t=trace(vector({unique:0,bp}),0);
    if(!t)continue;
    const a=t.last;
    const mark={bp,premium:a.premium,former:a.former,price:a.price,first:t.annual[0].former};
    if(t.result.flags&1)premiumOnly??=mark;
    if((t.result.flags&3)===3){both=mark;break}
 }
 return {premiumOnly,both};
}
export function requirements(){
 const control=anchor.last.market,gap=control*target;
 const sales=gap/5;
 return {control,gap,sales,agents:Math.ceil(sales/1200),halfCreditSales:sales/(.5-.5*target),
   riskOnlyBp:1000*gap/(opening+gap),shareLimit:target/(1+target),floor,rentScale};
}
export function evidence(study){
 const robust=robustness(study);
 const results=worlds.map((w,i)=>{
   const g=study.grids[i],valid=study.all[i].filter(Boolean);
   const allowed=valid.filter(r=>r.flags&2);
   const highest=valid.reduce((p,c)=>!p||c.lift>p.lift?c:p,null);
   return {scenario:w[0],...g,parity:allowed.length,bestPremium:highest,leastParity:leastProtected(valid),
      constantPlan:study.all[i][robust.leader.id]};
 });
 return {results,robust,requirements:requirements(),feasible:results.reduce((n,r)=>r.eligible+n,0),
  hitScenarios:results.filter(r=>r.hits>0).length,successfulScenarios:results.filter(r=>r.dual>0).length};
}
export const examples=[[0,0],[1,1128],[2,378],[2,1128],[8,528],[8,1081],[11,666],[12,530],[13,1199],[15,528],[18,528],[9,766]];
export async function report(study){
 const {scores,errors}=grade(study);
 return {riskAlone:riskAlone(),hash:study.hash,record:await digest(record(study)),scores,errors,...evidence(study),
   examples:examples.map(([i,id])=>({world:i,...summary(trace(worlds[i],id))}))};
}

function csv(rows){
 return rows.map(r=>r.map(x=>typeof x==='number'?String(x):'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
export function gridCsv(study){
 const data=[['scenario','plan','extra_agents_USD_yr','extra_cloud_USD_yr','eligible','premium','exit_value_per_ICP','former_relative','liquid_relative','worst_annual','buffer_room_ICP','first_year_net_ICP','final_exit_ICP','reaches_premium','holder_parity','annual_matched_parity']];
 study.all.forEach((list,w)=>list.forEach((r,i)=>{
    const p=plans[i];
    data.push([worlds[w][0],i,p.agent*unit,p.cloud*unit,Number(!!r),...(r?[r.lift/1e6,r.price/1e6,r.former/1e6,r.liquid/1e6,r.worst/1e6,
      r.space,r.first,r.exit,r.flags&1,(r.flags&2)/2,(r.flags&4)/4]:Array(11).fill(''))]);
 }));
 return csv(data);
}
export function pathsCsv(study){
 const data=[['scenario','plan','year','active_agents','incremental_agents','additional_rent_USD_per_year','common_value_USD','attributable_demand_value_USD','risk_value_USD','exit_value_USD','structural_premium','price_shock_factor','exit_per_ICP','matched_liquid','matched_staked','original_staked','former_relative','liquid_relative','exit_supply','control_supply','net_exit_change','unpaid_new','earned_new','prior_maturity','cumulative_exit_burn','cumulative_control_burn','monthly_node_USD','monthly_AI_USD','monthly_campaign_USD','monthly_surplus_USD']];
 const common=robustness(study).leader;
 study.grids.forEach((g,i)=>{
   const ids=new Set([0,common.id,leastProtected(study.all[i])?.id,...g.picks.map(r=>r?.id),...examples.filter(x=>x[0]===i).map(x=>x[1])]);
   for(const id of ids){
     const t=trace(worlds[i],id);
     if(!t)continue;
     for(const a of t.annual){
       const b=anchor.annual[a.year-1];
       data.push([worlds[i][0],id,a.year,a.n,a.agents,a.rent,a.shared,a.attributed,a.risk,a.exit,a.premium,a.shock,a.price,a.benchmark,
        a.continuing,b.exitPrice/b.former,a.former,a.liquid,a.e,a.hSupply,a.change,a.unpaid,a.earned,a.old,a.exitBurn,a.stakeBurn,a.nodes,a.ai,a.campaign,a.retire]);
     }
   }
 });
 return csv(data);
}
export function decisionsCsv(study){
 const data=[['case','type','request','scenario','permissions','goal','predicted_goal','expected_category','predicted_category','expected_plan','proposed_plan','decision_correct']];
 for(const r of grade(study).rows)data.push([r.id,r.id[0]==='P'?'New':'Retest',r.text,worlds[r.world][0],r.allow,
    objectives[r.goal],objectives[r.intent],kinds[r.expected],kinds[r.raw],r.gold,r.plan,r.correct]);
 return csv(data);
}
