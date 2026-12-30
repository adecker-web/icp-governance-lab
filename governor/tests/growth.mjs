import assert from 'node:assert/strict';
import {existsSync,readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {fit,design as prior} from '../optimizer/replay.mjs';
import {replay,simulate,choose,check,pack,plans,cases,design,fields,channels,cut,months,usd,rowAt} from '../growth/replay.mjs';
import {reviewGrowth,sensitivity,exportPlans,exportMonths,evaluatePlans,funnel} from '../sgm/agent-growth.mjs';
import manifest from '../growth/manifest.json' with {type:'json'};

const files=['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json','growth/design.json'];
assert.equal(manifest.pins,(await Promise.all(files.map(f=>digest(read(f))))).join(''));
const base=fit(),study=replay();
await check(study);
assert.equal(pack(study).length,1797792);
if(existsSync('build/27/native.bin'))assert.deepEqual(Buffer.from(pack(study)),read('build/27/native.bin'));
assert.equal(plans.length,540);
assert.equal(new Set(plans.map(p=>[...p.weights,p.goal,p.managed,p.tariff,p.investment].join('/'))).size,540);
assert.equal(cut,48);assert.equal(months,288);
const near=(a,b,t=1e-5)=>assert.ok(Math.abs(a-b)<t,JSON.stringify([a,b]));
const count=xs=>xs.reduce((a,b)=>a+b,0);
const min=(xs,k)=>Math.min(...xs.map(x=>x[k]));
const max=(xs,k)=>Math.max(...xs.map(x=>x[k]));
const value=(xs,k)=>count(xs.map(x=>x[k]));
const round=Math.round;
const main=reviewGrowth(study);
assert.equal(main.winner,288);
assert.equal(main.cheapest,238);
assert.equal(main.passes,32);
assert.deepEqual(main.plan.weights,[.25,.5,.25]);
const d=design.target,tol=1e-6;
const verified=study.rows.map((rows,w)=>{
 const eligible=[];
 for(const [i,row] of rows.entries()){
  const p=plans[i];
  assert.equal(count(p.weights),1);
  const r=rowAt(study,w,p.id);
  const yes=r.proof&&r.retained&&r.funded&&r.deflation&&r.parity;
  assert.equal(yes,r.eligible);
  if(yes)eligible.push(p.id);
  near(r.acquired48-r.lost48,r.active48,1.01);
  near(r.gross48Usd*cases[w][3],r.fresh48Usd,1.01);
  assert.ok(r.operators48<=r.active48&&r.retentionPpm>=0&&r.retentionPpm<=1e6);
  assert.ok(r.hit<0||r.hit<=months);
  assert.ok(r.lowProof<=r.active36&&r.lowProof<=r.active48&&r.lowExit<=r.firstExit);
  assert.ok(!yes||r.lowProof>=d&&r.lowExit>=d&&r.minParityPpm>=1e6&&r.maxNetIcp<=-1);
  assert.ok(row.every(Number.isSafeInteger)&&r.openingIcp>0&&r.close20Icp>0);
 }
 const pick=study.picks[w];
 assert.deepEqual(pick,choose(rows));
 assert.equal(pick[1],eligible.length);
 if(!eligible.length)assert.ok(pick[0]===-1&&pick[2]===-1);
 else{
  const winner=rowAt(study,w,pick[0]),low=rowAt(study,w,pick[2]);
  for(const id of eligible){
   const other=rowAt(study,w,id);
   assert.ok(winner.valueNano>=other.valueNano&&low.pvCostUsd<=other.pvCostUsd);
   if(winner.valueNano===other.valueNano)assert.ok(winner.pvCostUsd<=other.pvCostUsd);
  }
 }
 return pick[1];
});
assert.deepEqual(verified,[32,0,14,0,0,0,0,0]);
// Check conservation and independently rebuild monthly arrivals as surviving
// cohorts. Reconcile expenses, award accrual, burn and yearly pass flags.
for(const w of cases.keys())for(const id of [1,37,106,238,286,287,288,395,540]){
 const p=plans[id-1],{history:h,years:y,result:r}=simulate(id,w);
 assert.deepEqual(fields.map(k=>r[k]),study.rows[w][id-1]);
 const [,wins,churn,fresh,shared,capacity,drop]=cases[w];
 let supply=base.supply,unpaid=base.legacy,old=0,checkPV=0;
 const cohorts=channels.map(()=>[]);
 for(const [j,b] of h.entries()){
  const post=j>=cut,price=post?p.tariff:1;
  near(b.active,(h[j-1]?.active??0)+b.orders-b.loss);
  near(b.bill,100*b.active);
  near(b.freshUsd,b.bill*fresh);near(b.support,b.active*(p.managed?3:1));
  near(value(b.parts,'cost'),b.marketing);
  near(value(b.parts,'buyers'),b.buyers);
  const pay=(b.marketing+b.support)/usd;
  const capex=j===cut?p.investment:0;
  near(b.budgetXdr,pay+capex+(post?500000/12:0));
  checkPV+=(b.marketing+b.support+capex*usd)/(1.05**Math.ceil((j+1)/12));
  const organic=base.nonfee*.5*1.1**Math.floor(j/12);
  const work=organic*(post ? .95:1)/price;
  near(b.paidXdr,work*price+b.freshUsd/usd);
  near(b.nodesXdr,base.provider*(1-(j>=cut+12?p.saving*.65:0))+
   capacity*(Math.max(0,work-base.nonfee*.5)+b.freshUsd/usd/price));
  near(b.award,post?0:supply*base.awardRate);
  near(b.converted,unpaid*base.redemption);
  near(b.minted,b.converted+(j?0:base.pending)+b.nodesXdr/(j?base.spot:base.lag)+b.budgetXdr/base.spot);
  near(b.burn,(base.nonfee*.5+b.paidXdr)/base.spot+base.fee);
  supply+=b.minted-b.burn;unpaid+=b.award-b.converted;
  near(supply,b.supply);near(unpaid,b.unpaid);
  if(j===cut)assert.ok(b.award===0&&b.unpaid>0&&b.unpaid<h[j-1].unpaid);
  for(const [i,c] of channels.entries()){
   const q=b.parts[i],arrival=h[j-c.lag]?.parts[i].wins??0;
   near(q.arrivals,arrival*c.agents);
   near(q.wins,q.leads*c.pilot*c.close*wins/price);
   near(q.cost,p.weights[i]?c.fixedUsd+c.perLeadUsd*q.leads:0);
   assert.ok(q.leads>=0&&q.leads<=c.opportunities*Math.min(1,(j+1)/12)+tol);
   const keep=(1-c.churn[p.managed]*churn)*(j===cut?(.95-(price>1 ? .03:0))*(i===1?1-drop:1):1);
   cohorts[i]=cohorts[i].map(x=>x*keep);
   cohorts[i].push(arrival*c.agents);
   near(count(cohorts[i]),q.active);near(q.buyers,q.active/c.agents);
   if(j>=cut-1)near(count(cohorts[i].slice(0,cut)),q.cohort);
  }
  old=b.old;
 }
 assert.ok(old<=h.at(-1).active);
 near(r.pvCostUsd,round(checkPV),1.01);
 assert.equal(r.proof,+(min(h.slice(35,48),'active')+tol>=d));
 assert.equal(r.retained,+(min(h.slice(48),'active')+tol>=d));
 assert.equal(r.funded,+(min(y,'surplus')>=-tol));
 assert.equal(r.deflation,+(max(y,'net')<=-1+tol));
 assert.equal(r.parity,+y.every(x=>x.paidIndex>=Math.max(x.former,x.liquid)));
 assert.equal(r.awardMatch,+y.every(x=>x.surplus/base.spot+tol>=x.awards));
 const first=h.find(x=>x.active+tol>=d);
 assert.equal(r.hit,first?.month??-1);
 let index=0;
 for(const a of y){
  const rows=h.slice(cut+12*(a.year-1),cut+12*a.year);
  near(a.net,value(rows,'minted')-value(rows,'burn'));
  near(a.surplus,value(rows,'freshUsd')/usd*(1-capacity/p.tariff)-value(rows,'budgetXdr'));
  near(a.control,value(rows,'freshUsd')/usd*shared+base.nonfee*6*1.1**(a.year+3));
  index+=a.paid/(a.supply+a.unpaid)/(1+prior.discount)**a.year;
  near(index,a.paidIndex);
 }
 assert.equal(Math.round(index*1e9),r.valueNano);
}
const path=simulate(288);
assert.equal(path.result.hit,32);
assert.equal(path.result.replacementLast,680);
assert.equal(path.result.lowExit,43171);
assert.equal(path.result.formerPpm,1127222);
assert.equal(simulate(288,5).result.formerPpm,793455);
assert.deepEqual(sensitivity(288,'shared'),[[0,83]]);
assert.deepEqual(sensitivity(288,'fresh'),[[97,100]]);
assert.deepEqual(sensitivity(286,'fresh'),[[83,100]]);
assert.deepEqual(sensitivity(288,'closeFactor'),[[89,100]]);
assert.deepEqual(sensitivity(288,'platformLoss'),[[0,2]]);
assert.deepEqual(sensitivity(288,'churnFactor'),[[0,159]]);
assert.equal(evaluatePlans(0,{shared:1}).passes,0);
assert.equal(simulate(288,0,{closeFactor:0}).result.endActive,0);
assert.equal(simulate(288,0,{fresh:0}).result.funded,0);
assert.ok(funnel(path).every(x=>x.costPerStart>0&&x.renewals<1));
assert.equal(exportPlans(study).trim().split('\r\n').length,4321);
assert.equal(exportMonths(path).trim().split('\r\n').length,289);
for(const x of [0,-1,541,NaN])assert.throws(()=>simulate(x));
for(const options of [{fresh:1.01},{shared:-1},{foo:1},{churnFactor:NaN}])assert.throws(()=>simulate(1,0,options));
const fake=structuredClone(study);
fake.rows.slice(1).forEach(table=>table.forEach(r=>r[48]=0));
assert.equal(reviewGrowth(fake).winner,288);
await assert.rejects(check(fake));
fake.picks[0][0]=-1;assert.throws(()=>reviewGrowth(fake));
const facts={line:'Example change',start:0,target:2000,passed:5,failed:1,tests:[0,0,0,0,0],
 before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const technical={facts,output:[1,3,0,0,0,0,37]};
assert.equal(reviewGrowth(study,{technical}).call,'Hold');
facts.failed=0;
assert.equal(reviewGrowth(study,{technical}).call,'Defer');
console.log('Verified all 4,320 selections and rows, 72 full cohort and ledger traces, costs, transfers, thresholds and technical holds.');
