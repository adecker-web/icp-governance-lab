// Research calculations on the signed Phase 26 record. Nothing here can
// change an NNS decision or authorize spending, issuance, deposits or payouts.
import {enforce} from './model.mjs';
import {worlds,training,horizons,exits,policies,design,ledger,least,rank,
 fields,tiersXdr,tierFields,pickFields,step} from '../demand/replay.mjs';

const named=(keys,xs)=>Object.fromEntries(keys.map((k,i)=>[k,xs[i]]));
export function agentCount(xdr,monthly=design.agentUsdPerMonth,share=design.conversionPercent){
 if(!Number.isSafeInteger(xdr)||xdr< -1||!Number.isFinite(monthly)||monthly<=0||
    !Number.isFinite(share)||share<=0||share>100)throw Error('Invalid agent assumptions');
 if(xdr===-1)return null;
 const count=Math.ceil(xdr*design.usdPerXdr*100/(12*monthly*share));
 if(!Number.isSafeInteger(count))throw Error('Agent count out of range');
 return count;
}
function rowAt(study,w,h,id){
 const p=exits.findIndex(x=>x.id===id);
 if(p<0||!Number.isInteger(w)||!worlds[w]||!Number.isInteger(h)||!horizons[h])throw Error('Invalid plan or scenario');
 return named(fields,study.rows[w][p][h]);
}
export function reviewDemand(study,{scenario=2,year=20,plan=null,technical}={}){
 const h=horizons.indexOf(year),w=scenario;
 if(h<0||!Number.isInteger(w)||!worlds[w])throw Error('Invalid study settings');
 const minimum=least(study.rows[w],h);
 if(study.cheapest[w][h]!==minimum)throw Error('Invalid least-demand plan');
 const id=plan??(minimum<0?81:minimum);
 const row=rowAt(study,w,h,id);
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {h,w,year,minimum,plan:policies[id],row,prior,call:prior?.call==='Hold'?'Hold':'Defer',
  agents:agentCount(row.jointXdr),feasible:row.jointXdr>=0};
}
// Exploratory overlap sensitivity. At a fixed exit target, what fraction of
// the sales could also have happened under staking? Check all yearly prefixes.
export function overlap(review){
 const {year,w,plan,row:{jointXdr:D}}=review;
 if(D<0)return null;
 const exit=ledger(w,plan.id,D,year);
 const points=Array.from({length:101},(_,share)=>{
  const staking=ledger(w,0,D*share/100,year);
  if(!staking)return null;
  const ratios=exit.map((x,i)=>x.liquid/staking[i].former);
  const liquid=exit.at(-1).liquid/staking.at(-1).liquid;
  return {share,formerPpm:Math.round(1e6*ratios.at(-1)),liquidPpm:Math.round(1e6*liquid),
   passes:ratios.every(v=>v>=1)};
 });
 const last=points.filter(x=>x?.passes).at(-1);
 if(!last||(points[100]?.formerPpm??-1)!==review.row.sharedFormerPpm||
    (points[100]?.liquidPpm??-1)!==review.row.sharedLiquidPpm)throw Error('Overlap check failed');
 return {points,additionalPercent:100-last.share};
}
// Exploratory scale comparison, separate from index parity. Ask for enough
// residual burn after capacity and replacement governance to match every
// year's new maturity units in the original continuation benchmark. No cash
// is diverted or paid to holders. Respect all core tests and monthly bounds.
export function awardScale({w,plan,year,row}){
 const ref=ledger(w,0,0,year),base=ledger(w,plan.id,0,year);
 if(Math.round(ref.at(-1).earned)!==row.foregoneAwardsUnits)throw Error('Award benchmark mismatch');
 let d=row.jointXdr,peak=0;
 for(const [i,r] of base.entries()){
  const awards=ref[i].earned-(ref[i-1]?.earned??0);
  const need=r.increment>0?Math.ceil((awards+r.governance/r.rate-1e-6)/r.increment/step)*step:Infinity;
  if(need>d){d=need;peak=i+1}
 }
 const annualXdr=row.jointXdr<0||d>row.lastValidXdr?null:d;
 return {annualXdr,agents:annualXdr===null?null:agentCount(annualXdr),
  addedConstraintYear:annualXdr===null||!peak?null:peak,
  cumulativeUnits:row.foregoneAwardsUnits};
}
// Thresholds and positive-supply limits together define an interval, not
// permission to extrapolate a fixed conversion rate to arbitrary sales.
export function commonRange(study,h){
 const ranges=exits.map(({id},p)=>{
  const rows=study.rows.slice(0,training).map(w=>w[p][h]);
  if(rows.some(row=>row[5]<0))return null;
  const lower=Math.max(...rows.map(r=>r[5])),upper=Math.min(...rows.map(r=>r[6]));
  return lower<=upper?{id,lower,upper}:null;
 }).filter(Boolean).sort((a,b)=>a.lower-b.lower||a.id-b.id);
 return {count:ranges.length,lowest:ranges[0]??null};
}
export function valueRank(study,h,t){
 const order=rank(study.tiers,h,t),leader=order[0];
 const feasible=order.filter(x=>x.pass===training);
 const expect=[leader.id,leader.score,leader.pass,leader.stress,feasible.length,feasible[0]?.id??-1,feasible[0]?.score??-1];
 if(expect.some((v,i)=>v!==study.picks[h][t][i]))throw Error('Invalid holder-value ranking');
 return named(pickFields,expect);
}
export function summary(study){
 return horizons.map((year,h)=>({
  year,commonRange:commonRange(study,h),
  valueAtFixedSpend:tiersXdr.map((annualXdr,t)=>({annualXdr,...valueRank(study,h,t)})),
  scenarios:worlds.map(([name],w)=>{
   const r=reviewDemand(study,{scenario:w,year});
   const {jointXdr,sharedFormerPpm}=r.row;
   return {name,plan:r.minimum,annualXdr:r.feasible?jointXdr:null,agents:r.agents,
    sharedFormerPpm:sharedFormerPpm<0?null:sharedFormerPpm,
    exploratory:r.feasible?{uniquePercent:overlap(r).additionalPercent,awardScale:awardScale(r)}:null};
  })
 }));
}
export function exportRows(study){
 const columns=['scenario','set','year','plan','tariff','adoptionXdrPerYear','upfrontXdr','leastDemandPlan',
  ...fields,'agents100usdFullConversion','exploratoryAwardScaleXdr',...tiersXdr.flatMap(t=>tierFields.map(k=>k+'At'+t))];
 const out=[columns.join(',')];
 for(const [w,[title]] of worlds.entries())for(const [p,plan] of exits.entries())for(const [h,year] of horizons.entries()){
  const row=study.rows[w][p][h];
  out.push(['"'+title.replaceAll('"','""')+'"',w<training?'design':'reserved',year,plan.id,plan.tariff,
    plan.budget,plan.cost,study.cheapest[w][h],...row,agentCount(row[5])??'',
    awardScale({w,plan,year,row:named(fields,row)}).annualXdr??'',...study.tiers[w][p][h].flat()].join(','));
 }
 return out.join('\r\n')+'\r\n';
}

// Exploratory comparison within one scenario. Keep the certified demand
// bounds, round DOWN to a funded grid point, and rerun all eligible exits
// at equal recurring purchases. At exit each group owns the same claim.
export function compareDemand(study,review,agents,monthly=design.agentUsdPerMonth,
 conversion=design.conversionPercent,shared=100){
 if(!Number.isSafeInteger(agents)||agents<0||!Number.isInteger(shared)||shared<0||shared>100)
  throw Error('Invalid comparison');
 agentCount(0,monthly,conversion);
 const {w,year,h,minimum}=review;
 const sales=agents*monthly*12*conversion/100/design.usdPerXdr;
 if(sales>design.capXdr)return null;
 const annualXdr=Math.floor(sales/step)*step;
 const ref=ledger(w,0,annualXdr*shared/100,year);
 const candidates=[];
 let exhausted=0;
 for(const plan of exits){
  const row=rowAt(study,w,h,plan.id);
  if(row.lastValidXdr<annualXdr){exhausted++;continue}
  if(row.jointXdr<0||row.jointXdr>annualXdr)continue;
  const path=ledger(w,plan.id,annualXdr,year);
  if(!path)throw Error('Unexpected supply limit');
  const end=path.at(-1);
  const scale=awardScale({w,year,plan,row});
  candidates.push({id:plan.id,value:end.liquid,supply:Math.round(end.supply),
   matchesAwards:scale.annualXdr!==null&&scale.annualXdr<=annualXdr,
   passesOverlap:ref?path.every((r,i)=>r.liquid>=Math.max(ref[i].liquid,ref[i].former)):null,
   sharedFormerPpm:ref?Math.round(1e6*end.liquid/ref.at(-1).former):-1});
 }
 candidates.sort((a,b)=>b.value-a.value||a.id-b.id);
 const leader=candidates[0]??null;
 const base=candidates.find(x=>x.id===minimum);
 return {annualXdr,exhausted,passing:candidates.length,leader,
  versusMinimumPpm:base?Math.round(1e6*leader.value/base.value):null,
  overlapPassing:ref?candidates.filter(x=>x.passesOverlap).length:null,
  overlapLeader:candidates.find(x=>x.passesOverlap)?.id??null};
}
