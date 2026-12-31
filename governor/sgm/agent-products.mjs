// Research only. Retain any technical hold. A product result cannot execute a change.
import {fit} from '../optimizer/replay.mjs';
import {enforce} from './model.mjs';
import {simulate as adoption} from '../growth/replay.mjs';
import {plans,cases,fields,pickFields,services,rowAt,design,goal,monthlyUsd,months,cut,usd,
 quote,choose,prepare,evaluate,simulate,tariff} from '../products/replay.mjs';

export const labels=['Buyer and seller','Capacity','Paying agents','Coverage','Deflation','Both holder groups'];
export function failures(r){
 return [r.qualified===goal,r.scale,r.retained,r.funded,r.deflation,r.parity].flatMap((ok,i)=>ok?[]:[labels[i]]);
}
export function reviewProducts(study,{scenario=0,plan,technical}={}){
 const w=scenario,id=plan??study.picks[0][0];
 const result=rowAt(study,w,id),pick=choose(study.rows[w]);
 if(study.picks[w].length!==pick.length||pick.some((v,i)=>study.picks[w][i]!==v))throw Error('Selection mismatch');
 const prior=technical==null?null:enforce(technical.facts,technical.output);
 return {id,plan:plans[id-1],result,winner:pick[0],passes:pick[1],diversified:pick[2],
  failed:failures(result),prior,call:prior?.call==='Hold'?'Hold':'Defer'};
}
export function rerank(ctx){
 return choose(plans.map(p=>{
  const {result}=evaluate(p.id,ctx,false);
  return fields.map(k=>result[k]);
 }));
}
// All functions below this point are exploratory unless exporting the pinned table.
// A separate operator funds delivery for the direct-compute illustration.
export function direct(a){
 const fixed=design.rates.base*design.seconds/1e12*usd*tariff;
 const q=quote(a);
 const scale=(monthlyUsd-fixed)/(q.charge-fixed);
 const requested=a.quantity*scale;
 const ctx=prepare(),i=services.indexOf(a);
 const pressure=q.load.map((v,k)=>v*scale*goal/ctx.limits[k]);
 return {name:a.name,quantity:requested,perDay:requested/30,scale,peakRatio:Math.max(...pressure),
  externalUsd:a.outsideUsd*scale,unit:a.unit,agentEquivalents:Math.ceil(monthlyUsd*goal/q.charge),
  job:i};
}
export function reprice({alt,minutes,kib}={},ctx=prepare()){
 const a={...services[1]};
 if(alt!==undefined)a.alternativeUsd=alt;
 if(minutes!==undefined)a.minutes=minutes;
 if(kib!==undefined)a.rawBytes=kib*1024;
 const quotes=ctx.quotes.slice();quotes[1]=quote(a,ctx.params);
 return {...ctx,quotes};
}
export function checkly(){
 const requests=services[1].quantity*services[1].calls;
 const packs=Math.ceil((requests-25000)/10000);
 const alt=24+packs*1.8;
 const q=reprice({alt}).quotes[1];
 return {requests,packs,alt,value:q.value,required:q.requiredMinutes,short:design.buyerHurdle-q.value};
}
export function range(id,key,lo,hi){
 const out=[];
 for(let i=lo;i<=hi;i++){
  if(!evaluate(id,prepare(0,{[key]:i/100}),false).result.eligible)continue;
  const last=out.at(-1);
  if(last&&last[1]+1===i)last[1]=i;
  else out.push([i,i]);
 }
 return out;
}
export function reserve(){
 // Only the acquisition path changes. This is a seat requirement, not a ranked plan.
 const floor=n=>Math.min(...adoption(design.growthPlan,0,{},true,n).history.slice(cut-1).map(x=>x.active));
 let lo=goal,hi=60000;
 if(floor(hi)<goal)return null;
 while(lo<hi){
  const mid=Math.floor((lo+hi)/2);
  if(floor(mid)+1e-6>=goal)hi=mid;else lo=mid+1;
 }
 return {goal:lo,low:floor(lo),previous:floor(lo-1)};
}
export function diagnostic(ctx,id){
 const {quotes,result}=evaluate(id,ctx,false);
 const q=quotes[1],p=rerank(ctx);
 return {passes:p[1],winner:p[0],value:q.value,charge:q.charge,margin:q.margin,referenceFailures:failures(result),
  referenceMaxNetIcp:result.maxNetIcp};
}
// At one-point spacing a small second line may fit even though 20% fails.
export function pairs(ctx=prepare()){
 const bases=plans.filter(p=>p.seats[1]===goal);
 return services.flatMap((service,i)=>{
  if(i===1)return [];
  let count=0,widest=null,best=null;
  for(let pct=1;pct<100;pct++){
   const seats=services.map((_,j)=>j===1?goal*(100-pct)/100:j===i?goal*pct/100:0);
   for(const p of bases){
    const {result:r}=evaluate(p.id,ctx,false,seats);
    if(!r.eligible)continue;
    count++;
    const point={pct,agents:seats[i],investment:p.investment,valueNano:r.valueNano,net1Icp:r.net1Icp};
    if(!widest||widest.pct<pct||widest.pct===pct&&widest.valueNano<r.valueNano)widest=point;
    if(!best||best.valueNano<r.valueNano)best=point;
   }
  }
  return [{name:service.name,count,widest,best}];
 });
}
// Change only the post-handover ICP/XDR conversion. Without new staking
// awards, maturity redemptions depend only on the unpaid balance at exit.
// Separate the fixed ICP leg from the leg denominated in XDR.
export function conversion(path){
 const f=fit();
 const byYear=path.years.map(y=>{
  const h=path.history.slice(cut+12*(y.year-1),cut+12*y.year);
  const fixed=h.reduce((s,m)=>s+m.converted-f.fee,0);
  const variable=y.net-fixed;
  return {year:y.year,twice:Math.round(fixed+variable/2),limit:fixed+1>0?-variable/(fixed+1):Infinity};
 });
 const bound=byYear.reduce((a,b)=>b.limit<a.limit?b:a);
 return {openingXdrPerIcp:f.spot,openingUsdPerIcp:f.spot*usd,
  firstNetAtDouble:byYear[0].twice,limitingYear:bound.year,maximumRateMultiple:bound.limit,
  limitUsd:bound.limit*f.spot*usd};
}
export function transfer(q){
 const gib=q.calls*services[1].rawBytes*design.limits.replicas/2**30;
 return {upstreamGiB:gib,extraUsdPerGiBAtMargin:(q.margin-design.vendorFloor)/gib,marginAtCent:q.margin-.01*gib};
}
export function summary(study){
 const {plan}=reviewProducts(study),id=plan.id;
 const paths=cases.map(([name],w)=>{
  const r=reviewProducts(study,{scenario:w,plan:id});
  return {name,...Object.fromEntries(pickFields.map((k,j)=>[k,study.picks[w][j]])),
   referenceFailures:r.failed,referenceResult:r.result};
 });
 const path=simulate(id),{history,years}=path;
 const comparison=checkly(),premium=Math.ceil(comparison.required);
 const full=adoption(design.growthPlan,0,{},true,goal);
 const ranges=Object.fromEntries([['fresh',0,100],['shared',0,100],['volume',0,150],['headroom',1,100],
   ['closeFactor',0,100],['timeCredit',0,100]].map(([k,lo,hi])=>[k,range(id,k,lo,hi)]));
 const paid=history.slice(cut,cut+12).reduce((s,h)=>s+h.freshUsd,0);
 const directUnits=direct(services[1]);
 const directCtx=prepare(),q=quote(services[1],{volume:directUnits.scale});
 // Upper bound only. Outside expense is borne separately by a self-hosting
 // operator. Bypass software pricing gates for this direct resource purchase.
 directCtx.quotes[1]={...q,ok:true};
 const self=evaluate(id,directCtx,false).result;
 return {reference:plan,passes:plans.filter(p=>rowAt(study,0,p.id).eligible).map(p=>p.id),
  paths,unitEconomics:path.quotes,limits:path.limits,use:path.load,preHandoverSpendUsd:history.slice(0,cut).reduce((s,h)=>s+h.support+h.marketing,0),
  firstYearFreshUsd:paid,firstYearGrossUsd:history.slice(cut,cut+12).reduce((s,h)=>s+h.bill,0),
  postExitRecoveryMonth:history.slice(cut).find(h=>h.active+1e-6>=goal)?.month??null,
  milestones:[6,12,24,36,48,49,55,60,months].map(m=>({month:m,active:history[m-1].active,buyers:full.history[m-1].buyers})),
  years:years.filter(y=>[1,5,10,20].includes(y.year)),
  exploratory:{conversion:conversion(path),transfer:transfer(path.quotes[1]),twoProductScreen:pairs(),oneFactorPassPct:ranges,continuousGoal:reserve(),alternative:comparison,
   cheaper:diagnostic(reprice({alt:comparison.alt}),id),cheaperWithPremium:diagnostic(reprice({alt:comparison.alt,minutes:premium}),id),
   smallerResponses:diagnostic(reprice({kib:64}),id),directPurchases:services.map(direct),
   selfHostedUpperBound:{freshUsd:self.freshUsd,net1Icp:self.net1Icp,scale:self.scale,formerPpm:self.formerPpm,liquidPpm:self.liquidPpm}}};
}
function csv(matrix){
 return matrix.map(r=>r.map(x=>typeof x==='string'?'"'+x.replaceAll('"','""')+'"':x).join(',')).join('\r\n')+'\r\n';
}
export function exportPlans(study){
 const out=[['case','id',...services.map(s=>s.name+' seats'),'efficiencyXdr','winner','diversified',...fields]];
 for(const [w,[name]] of cases.entries())for(const p of plans)
  out.push([name,p.id,...p.seats,p.investment,study.picks[w][0],study.picks[w][2],...study.rows[w][p.id-1]]);
 return csv(out);
}
export function exportMonths(path){
 const keys=['month','active','bill','cyclesUsd','freshUsd','marketing','support','supply','unpaid','award',
  'converted','minted','burn','paidXdr','nodesXdr','budgetXdr','refSupply'];
 return csv([['plan','scenario',...keys],...path.history.map(h=>[path.id,path.params.name,
   ...keys.map(k=>h[k]==null?'':Math.round(h[k]*1e4)/1e4)])]);
}
