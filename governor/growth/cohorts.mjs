// Exploratory check outside the registered economic optimization. A fleet
// can leave all at once. Reproduce integer account launches and losses for
// the 48-month build plus all twenty years after the handover.
import {plans,channels,cut,design,target,months,usd,accountForDemand} from './replay.mjs';
import {design as economic} from '../optimizer/replay.mjs';
const seed=27042605;
function randomStream(i){
 let x=(seed+Math.imul(i+1,0x9e3779b1))>>>0;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)+.5)/4294967296};
}
// Count Bernoulli successes by skipping geometric runs of failures.
export function countWins(n,p,random){
 if(!Number.isSafeInteger(n)||n<0||!(p>=0&&p<=1))throw Error('Invalid account funnel');
 if(p===1||p===0)return p*n;
 const log=Math.log1p(-p);
 let wins=0;
 while(n>0){
  n-=1+Math.floor(Math.log(random())/log);
  if(n>=0)wins++;
 }
 return wins;
}
export function runCohort(plan,goal,trial){
 const random=randomStream(trial);
 const round=n=>Math.floor(n)+Number(random()<n%1);
 const channelsNow=channels.map((a,i)=>({a,held:0,book:new Int32Array(months+7),
  goal:goal*plan.weights[i]/a.agents}));
 let minBuild=Infinity,minAfter=Infinity,lowAt=0,outlay=0,atCut,starts=0,lost=0;
 const demand=new Float64Array(months+1),spend=new Float64Array(months+1);
 let yearOne=Infinity;
 for(let t=1;t<=months;t++){
  let active=0,bill=0;
  for(const b of channelsNow){
   const {a,book}=b;
   if(!b.goal)continue;
   const c=a.churn[plan.managed],keep=(1-c)*(t===cut+1?
    1-economic.worlds[design.world][8]-(plan.tariff>1?design.priceShock:0):1);
   const leave=countWins(b.held,1-keep,random);
   b.held+=book[t]-leave;lost+=leave*a.agents;starts+=book[t]*a.agents;
   active+=b.held*a.agents;
   let expected=b.held;
   for(let j=1;j<=a.lag;j++)expected=expected*(1-c)+book[t+j];
   const win=a.pilot*a.close/(t>cut?plan.tariff:1);
   const cap=a.opportunities*Math.min(1,t/design.ramp);
   const evaluations=round(Math.min(cap,Math.max(0,b.goal-expected)/win));
   book[t+a.lag]=countWins(evaluations,win,random);
   bill+=evaluations*a.perLeadUsd+a.fixedUsd+b.held*a.agents*design.supportUsd[plan.managed];
  }
  if(t<=cut)outlay+=bill;
  spend[t]=bill/usd;
  demand[t]=active*design.monthlyUsd/usd;
  if(t>cut&&t<=cut+12)yearOne=Math.min(yearOne,active);
  if(starts-lost!==active)throw Error('Cohort conservation');
  if(t===cut)atCut=active;
  if(t>=design.deadline&&t<=cut)minBuild=Math.min(minBuild,active);
  if(t>cut&&active<minAfter){minAfter=active;lowAt=t-cut}
 }
 const r=accountForDemand(plan,{capacity:design.cases[0][5],shared:design.cases[0][4]},demand,spend,
  {proof:+(minBuild>=target),retained:+(minAfter>=target)});
 return {atCut,minBuild,minAfter,lowAt,yearOne,outlay,pass:r.eligible,
  net1:r.net1Icp,finalSupply:r.close20Icp,former:r.formerPpm};
}
export function cohortReport(id=288,runs=1000){
 const p=plans[id-1];
 if(!p||!Number.isInteger(runs)||runs<=0||runs>10000)throw Error('Invalid replication');
 const variants=[target,design.goals[1],Math.ceil(target*1.15)].map(goal=>{
  const records=Array.from({length:runs},(_,trial)=>runCohort(p,goal,trial));
  const quantiles=k=>{
   const sorted=records.map(x=>x[k]).sort((a,b)=>a-b);
   return [.05,.50,.95].map(q=>sorted[Math.ceil(q*runs)-1]);
  };
  const count=f=>records.filter(f).length;
  return {goal,throughProof:count(r=>r.minBuild>=target),
   throughYearOne:count(r=>r.minBuild>=target&&r.yearOne>=target),
   throughYear20:count(r=>r.minBuild>=target&&r.minAfter>=target),allTests:count(r=>r.pass),
   yearOneNet:quantiles('net1'),year20Supply:quantiles('finalSupply'),formerPpm:quantiles('former'),
   monthOneIsLow:count(r=>r.lowAt===1),atCut:quantiles('atCut'),
   lowAfter:quantiles('minAfter'),costUsd:quantiles('outlay')};
 });
 return {plan:id,seed,runs,months,percentiles:[5,50,95],variants};
}
