// Browser implementation. Generate starts from a calendar of customer cohorts,
// then post monthly cash flows to the issuance ledger and its control.
import design from './design.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import money from '../demand/design.json' with {type:'json'};
import {fit,design as economic} from '../optimizer/replay.mjs';
import {bytes,digest} from '../economics/format.mjs';
export {design};
export const {target,monthlyUsd,channels,cases,fields,pickFields}=design;
export const cut=design.deadline+design.evidence,months=cut+12*design.years,usd=money.usdPerXdr;
const [,growth,share,elasticity,,,savingsRealized,,exitLoss,governance,fx,speed]=economic.worlds[design.world];
const f=fit(),spot=f.spot*fx,start=f.nonfee*share,background=f.nonfee-start;
const plans=[];
const mix=design.mixDivisor;
for(let d=0;d<=mix;d++)for(let p=0;p<=mix-d;p++)
 for(const goal of design.goals)for(const [managed,name] of design.retention.entries())
  for(const tariff of economic.tariffs)for(const [i,investment] of economic.investment.entries())
   plans.push({id:plans.length+1,weights:[d,p,mix-d-p].map(v=>v/mix),goal,managed,name,
    tariff,investment,saving:economic.savings[i]});
export {plans};
export const size=160+8*cases.length*(plans.length*fields.length+pickFields.length);
const whole=v=>Math.sign(v)*Math.floor(Math.abs(v)+0.5);
const round=v=>whole(whole(v*1e5)/1e5);
const tol=1e-6;
const named=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
export function rowAt(s,w,id){
 if(!Number.isInteger(w)||!cases[w]||!Number.isInteger(id)||!plans[id-1])throw Error('Invalid growth selection');
 return named(fields,s.rows[w][id-1]);
}
export function simulate(id,w=0,options={},detail=true,goalOverride=null){
 if(!Number.isInteger(w)||!cases[w]||!Number.isInteger(id)||!plans[id-1])throw Error('Invalid growth selection');
 const plan=goalOverride===null?plans[id-1]:{...plans[id-1],goal:goalOverride},{goal,managed,tariff,investment,saving}=plan;
 const params={...named(design.dimensions,cases[w]),...options};
 for(const k of Object.keys(options)){
  const max={closeFactor:2,churnFactor:3,fresh:1,shared:1,capacity:1.5,platformLoss:1}[k];
  if(typeof max!=='number'||!Number.isFinite(options[k])||options[k]<0||options[k]>max)throw Error('Invalid sensitivity');
 }
 const {closeFactor:wins,churnFactor,fresh,shared,capacity,platformLoss}=params;
 const operating=channels.map((a,i)=>({
  channel:a,quota:plan.weights[i]*goal,survival:1-a.churn[managed]*churnFactor,
  due:new Float64Array(months+1+a.lag),active:0,old:0
 }));
 const demand=new Float64Array(months+1),spend=new Float64Array(months+1);
 const history=[],years=[],result=Object.fromEntries(fields.map(k=>[k,0]));
 let totalAdds=0,totalLost=0,bills=0,marketing=0,service=0,maximum=0,pv=0;
 let minAfter=Infinity,minProof=Infinity,atCut=0,first=-1;
 let added=0,churned=0,annualCost=0,annualFresh=0;
 for(let t=1;t<=months;t++){
  if(t%12===1)added=churned=annualCost=annualFresh=0;
  const parts=detail?[]:null;
  let active=0,buyers=0,old=0,orders=0,loss=0,cost=0;
  for(let i=0;i<3;i++){
   const book=operating[i];
   const {channel:a,quota,survival,due}=book;
   if(!quota){if(detail)parts.push({active:0,arrivals:0,lost:0,leads:0,pilots:0,wins:0,cost:0,buyers:0,cohort:0});continue}
   const shock=t===cut+1?(1-exitLoss-(tariff>1?design.priceShock:0))*(i===1?1-platformLoss:1):1;
   const previous=book.active;
   const remaining=previous*survival*shock;
   book.active=remaining+due[t];
   if(t===cut)book.old=book.active;
   if(t>cut)book.old*=survival*shock;
   const perLead=a.pilot*a.close*a.agents*wins/(t>cut?tariff:1);
   let forecast=book.active;
   for(let u=t+1;u<=t+a.lag;u++)forecast=forecast*survival+due[u];
   const leads=perLead===0?a.opportunities*Math.min(1,t/design.ramp):
    Math.min(a.opportunities*Math.min(1,t/design.ramp),Math.max(0,quota-forecast)/perLead);
   due[t+a.lag]=leads*perLead;
   const amount=leads*a.perLeadUsd+a.fixedUsd;
   active+=book.active;buyers+=book.active/a.agents;old+=book.old;
   orders+=due[t];loss+=previous-remaining;cost+=amount;
   if(detail)parts.push({active:book.active,arrivals:due[t],lost:previous-remaining,leads,
    pilots:leads*a.pilot,wins:due[t+a.lag]/a.agents,cost:amount,buyers:book.active/a.agents,cohort:book.old});
  }
  const support=active*design.supportUsd[managed],bill=active*monthlyUsd;
  const program=cost+support;
  totalAdds+=orders;totalLost+=loss;bills+=bill;marketing+=cost;service+=support;
  added+=orders;churned+=loss;annualCost+=program;annualFresh+=bill*fresh;
  demand[t]=bill*fresh/usd;spend[t]=program/usd;
  maximum=Math.max(maximum,program);
  pv+=(program+(t===cut+1?investment*usd:0))/(1+economic.discount)**Math.ceil(t/12);
  if(first<0&&active+tol>=target)first=t;
  if(t>=design.deadline&&t<=cut)minProof=Math.min(minProof,active);
  if(t>cut&&active+tol<minAfter){minAfter=active;result.lowExitMonth=t-cut}
  if(t<=cut&&t%12===0)result['active'+t]=round(active);
  if(t===cut){
   atCut=active;
   Object.assign(result,{acquired48:round(totalAdds),lost48:round(totalLost),marketing48Usd:round(marketing),
    support48Usd:round(service),gross48Usd:round(bills),fresh48Usd:round(bills*fresh),operators48:round(buyers)});
  }
  if(t===cut+1)result.firstExit=round(active);
  if(t===cut+12)Object.assign(result,{acquiredY1:round(added),lostY1:round(churned),
   costY1Usd:round(annualCost),freshY1Usd:round(annualFresh),retentionPpm:atCut?round(old*1e6/atCut):0});
  if(t===months)Object.assign(result,{costLastUsd:round(annualCost),replacementLast:round(added/12),
   endActive:round(active),maxCostUsd:round(maximum),pvCostUsd:round(pv),grossAdds:round(totalAdds)});
  if(detail)history.push({month:t,active,orders,loss,buyers,bill,freshUsd:bill*fresh,marketing:cost,support,old,parts});
 }
 Object.assign(result,{hit:first,lowProof:round(minProof),lowExit:round(minAfter),
  proof:+(minProof+tol>=target),retained:+(minAfter+tol>=target)});
 accountForDemand(plan,params,demand,spend,result,detail?history:null,years);
 return {id,w,params,result,history,years};
}
// Also accepts externally generated launch paths in the exploratory stress.
export function accountForDemand(plan,{capacity,shared},demand,spend,result,history=null,years=[],workload=null){
 const detail=!!history,{tariff,saving,investment}=plan;
 // Pre-handover costs, ICP burn, legacy conversions and awards are common to
 // both branches. Charge all post-handover commercial costs to the exit.
 const account={supply:f.supply,unpaid:f.legacy,earned:0};
 function post(a,t,stake,nodes,budget,paid){
  const convert=a.unpaid*f.redemption*speed;
  const award=stake?a.supply*f.awardRate:0;
  const minted=convert+(t===1?f.pending:0)+nodes/(t===1?f.lag:spot)+budget/spot;
  const burn=(background+paid)/spot+f.fee;
  a.supply+=minted-burn;a.unpaid+=award-convert;a.earned+=award;
  if(!(a.supply>0&&a.unpaid>=0))throw Error('Supply domain exceeded');
  if(detail&&a===account)Object.assign(history[t-1],{minted,burn,award,converted:convert,supply:a.supply,unpaid:a.unpaid,paidXdr:paid,nodesXdr:nodes,budgetXdr:budget});
 }
 let ref,netPeak=-Infinity,floor=Infinity,lowest=Infinity;
 let paidIndex=0,liquid=0,former=0,matched=true;
 for(let y=1-cut/12;y<=design.years;y++){
  const postExit=y>0;
  if(y===1){
   result.openingIcp=round(account.supply);result.openingMaturity=round(account.unpaid);
   account.earned=0;ref={...account};
  }
  const organic=start*(1+growth)**(y+cut/12-1);
  const price=postExit?tariff:1;
  const work=organic*(postExit?1-exitLoss:1)/price**elasticity;
  const baseline=f.provider*(y>1?1-saving*savingsRealized:1);
  const opening=account.supply,prior=ref?.earned;
  let paid=0,control=0,surplus=0;
  for(let j=1;j<=12;j++){
   const t=cut+(y-1)*12+j,d=demand[t];
   const budget=spend[t]+(postExit?governance/12:0)+(t===cut+1?investment:0);
   const use=workload?workload[t]:d/price;
   const provider=baseline+capacity*(Math.max(0,work-start)+use);
   post(account,t,!postExit,provider,budget,work*price+d);
   if(!postExit)continue;
   const same=workload?d*shared/price:d*shared;
   post(ref,t,true,f.provider+capacity*(Math.max(0,organic-start)+(workload?use*shared:same)),0,organic+same);
   paid+=work*price+d;control+=organic+same;
   surplus+=(workload?d-capacity*use:d*(1-capacity/price))-budget;
   if(detail)history[t-1].refSupply=ref.supply;
  }
  if(!postExit)continue;
  const net=account.supply-opening,awards=ref.earned-prior;
  const discount=(1+economic.discount)**(-y);
  paidIndex+=paid*discount/(account.supply+account.unpaid);
  const b=control*discount/(ref.supply+ref.unpaid);
  liquid+=b;former+=b*(1+ref.earned/f.locked);
  netPeak=Math.max(netPeak,net);floor=Math.min(floor,surplus);
  lowest=Math.min(lowest,paidIndex/Math.max(former,liquid));
  matched=matched&&surplus/spot+tol>=awards;
  if(economic.horizons.includes(y)){
   result['net'+y+'Icp']=round(net);
   result['close'+y+'Icp']=round(account.supply);
  }
  if(detail)years.push({year:y,net,awards,surplus,paid,control,paidIndex,liquid,former,
   supply:account.supply,refSupply:ref.supply,unpaid:account.unpaid});
 }
 Object.assign(result,{maxNetIcp:round(netPeak),minCoverXdr:round(floor),valueNano:whole(paidIndex*1e9),
  liquidPpm:round(paidIndex*1e6/liquid),formerPpm:round(paidIndex*1e6/former),
  minParityPpm:round(lowest*1e6),ref20Icp:round(ref.supply),newAwards:round(ref.earned),
  funded:+(floor>=-tol),deflation:+(netPeak<=-1+tol),parity:+(lowest>=1),awardMatch:+matched});
 result.eligible=+(result.proof&&result.retained&&result.funded&&result.deflation&&result.parity);
 return result;
}
export function choose(table){
 const rows=table.map((r,i)=>({id:i+1,r})),ok=rows.filter(x=>x.r[48]);
 const byCost=(a,b)=>a.r[51]-b.r[51]||a.id-b.id;
 const low=[...ok].sort(byCost)[0],best=ok.sort((a,b)=>b.r[35]-a.r[35]||byCost(a,b))[0];
 const n=i=>table.reduce((t,r)=>t+r[i],0);
 return [best?.id??-1,ok.length,low?.id??-1,table.filter(r=>r[43]&&r[44]).length,n(45),n(46),n(47),ok.filter(x=>x.r[49]).length];
}
export function replay(){
 const rows=cases.map((_,w)=>plans.map(({id})=>{
  const {result}=simulate(id,w,{},false);
  return fields.map(k=>result[k]);
 }));
 return {rows,picks:rows.map(choose)};
}
export function pack({rows,picks}){
 const out=new Uint8Array(size),v=new DataView(out.buffer);
 out.set(bytes(manifest.pins));let cursor=160;
 function append(values,n){
  if(values.length!==n)throw Error('Invalid field count');
  for(const x of values){
   if(!Number.isSafeInteger(x))throw Error('Invalid output');
   v.setBigInt64(cursor,BigInt(x),true);cursor+=8;
  }
 }
 for(const r of rows)for(const plan of r)append(plan,fields.length);
 for(const p of picks)append(p,pickFields.length);
 if(cursor!==size)throw Error('Incomplete study');
 return out;
}
export async function check(study){
 if(await digest(pack(study))!==manifest.sha)throw Error('Phase 27 replay differs from Training Lab');
 return true;
}
