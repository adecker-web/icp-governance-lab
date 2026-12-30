// Independent reconstruction from daily observations. No generated C++ inputs.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest,pack,unpack,fields,horizons,policies,cases} from '../economics/format.mjs';
import raw from '../economics/observations.json' with {type:'json'};
import results from '../economics/results.json' with {type:'json'};
const {stats,rows}=results;
assert.equal(await digest(pack(results)),results.result);
assert.equal(results.inputs,await digest(read('economics/observations.json'))+await digest(read('economics/design.json')));
assert.deepEqual(unpack(pack(results)),{inputs:results.inputs,stats,rows});
assert.deepEqual(horizons,[1,5,10,20]);
assert.deepEqual(policies.map(p=>[p.id,p.months,p.settle]),[
 ['keep',-1,false],['end',0,false],['taper',24,false],['cash',0,true]
]);
assert.equal(cases.length,8);
const value=k=>Number(raw.stock[k][1]);
const supply=value('supply_e8s')/1e8,release=value('total_locked_e8s')/1e8;
const legacy=(value('total_maturity_e8s_equivalent')+value('total_staked_maturity_e8s_equivalent'))/1e8;
const pending=value('total_maturity_disbursements_in_progress_e8s_equivalent')/1e8;
const xdr=value('spot_xdr_10000')/1e4,lag=value('average_xdr_10000')/1e4;
assert.ok(legacy>0&&pending>0&&release>0&&release<=value('total_staked_e8s')/1e8&&release<supply);
assert.equal(raw.daily.length,183);
let total=BigInt(raw.boundaries['1780272000']),cost=0,spend=0,fees=0,awards=0,weight=0;
const monthly=[];
for(const [i,[date,change,burn,fee,mint,award,rate,mean]] of raw.daily.entries()){
 assert.equal(date,new Date(Date.UTC(2026,5,i+1)).toISOString().slice(0,10));
 for(const n of [change,burn,fee,mint,award,rate,mean])assert.ok(Number.isSafeInteger(n));
 if(date.endsWith('-01')){monthly.push(0);weight+=Number(total)/1e8}
 total+=BigInt(change);
 monthly[monthly.length-1]+=(change+burn+fee-mint)/1e8;
 cost+=mint*mean/1e12;spend+=burn*rate/1e12;fees+=fee/1e8;awards+=award/1e8;
}
assert.equal(total,BigInt(raw.boundaries['1796083200']));
const mean=a=>a.reduce((a,b)=>a+b,0)/a.length;
const mae=f=>Math.round(mean([3,4,5].map(i=>Math.abs(f(i)-monthly[i]))));
const monthlyMint=mean(monthly);
assert.deepEqual(stats,{
 supply:Math.round(supply),locked:Math.round(release),legacy:Math.round(legacy),pending:Math.round(pending),
 nodesXdrYear:Math.round(2*cost),demandXdrYear:Math.round(2*spend),feesYear:Math.round(2*fees),
 residualYear:Math.round(monthlyMint*12),awardsYear:Math.round(12*awards*supply/weight),
 retrospectiveMae:mae(i=>mean(monthly.slice(0,i))),persistenceMae:mae(i=>monthly[i-1])
});
let checked=0;
for(const [ci,c] of cases.entries()){
 const price=xdr*c.xdrFactor;
 const convert=monthlyMint/legacy*c.attribution;
 for(const [pi,p] of policies.entries()){
  let priorConsumption=0,outstandingNew=0,allocated=0,exposure=0,consumption=0,previous=supply,end=supply;
  for(let t=1;t<=240;t++){
   const fraction=p.id==='keep'?0:p.id==='taper'?Math.min(t,24)/24:1;
   exposure+=fraction;
   const demand=spend/6*(1+c.growth)**Math.floor((t-1)/12)*(1-fraction*(1-c.relativeDemand));
   consumption+=demand;
   const earned=end*(1-fraction)*awards/weight;
   outstandingNew=outstandingNew*(1-convert)+earned;
   allocated+=earned;
   // A closed form for opening claims and cumulative ledger totals.
   const unpaid=p.settle?0:legacy*(1-convert)**t;
   const old=legacy-unpaid+pending,fresh=allocated-outstandingNew;
   const provider=cost/6*(1/lag+(t-1)/price);
   const governance=exposure*c.budget/12/price;
   const other=monthlyMint*(1-c.attribution)*t;
   const burned=consumption/price;
   end=supply+old+fresh+provider+governance+other-burned-fees*t/6;
   if(t%12)continue;
   const annual=consumption-(t===12?0:priorConsumption);
   const actual=rows[ci][pi][t/12-1];
   const expected=[end,old,fresh,allocated,unpaid+outstandingNew,provider,governance,other,
     burned,fees*t/6,release*fraction,end-previous,annual,annual+(end-previous)*price];
   assert.equal(actual.length,fields.length);
   expected.forEach((x,k)=>assert.equal(actual[k],Math.round(x),[c.id,p.id,t,fields[k]].join('/')));
   assert.ok(end>0&&unpaid>=0&&outstandingNew>=0);
   previous=end;priorConsumption=consumption;checked++;
  }
 }
}
assert.equal(checked,640);
for(const [i,group] of rows.entries()){
 const [keep,now,taper,cash]=group;
 assert.ok(now.every(r=>r[2]===0&&r[3]===0&&r[10]===stats.locked));
 assert.ok(keep.every(r=>r[10]===0&&r[6]===0));
 assert.ok(cash.every(r=>r[4]===0&&r[1]===Math.round(legacy+pending)));
 assert.ok(taper[0][10]<stats.locked&&taper.slice(1).every(r=>r[10]===stats.locked));
 assert.ok(keep.every((r,y)=>r[1]===now[y][1]&&r[5]===now[y][5]));
 assert.ok(now.every((r,y)=>Math.abs(cash[y][0]-r[0]-r[4])<=1));
 if(cases[i].budget===0)assert.ok(now.every(r=>r[6]===0));
}
assert.ok(rows[0][1][0][0]>rows[0][0][0][0]&&rows[0][1][4][0]<rows[0][0][4][0]);
assert.ok(rows[6][1][4][0]>rows[6][0][4][0]);
assert.ok(rows[2][1][19][11]<0);
console.log('Reconciled 183 daily records, 11 fit measures and all 8,960 annual values across 32 paths.');
import {compare,reviewEconomics,stress,yearRow} from '../sgm/economic-review.mjs';
const facts={line:'Sample change',start:0,target:2000,passed:5,failed:0,tests:[0,0,0,0,0],
  before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const output=[1,3,0,0,0,0,37];
for(const c of cases)for(const p of policies.slice(1))for(const y of horizons){
 const opts={scenario:c.id,policy:p.id,year:y},review=reviewEconomics(opts);
 assert.equal(review.call,'Defer');assert.ok(review.blockers.length>=3);
 assert.equal(reviewEconomics({...opts,technical:{facts,output}}).call,'Defer');
 assert.equal(reviewEconomics({...opts,technical:{facts:{...facts,failed:1},output}}).call,'Hold');
 assert.equal(reviewEconomics({...opts,technical:{facts,output:[1,3,1,0,0,0,37]}}).call,'Hold');
 const comp=review.economics;
 assert.ok(Math.abs(stress(c.id,p.id,y,comp.neutralCapChange,0).relativeUnitValue)<1e-12);
 assert.equal(stress(c.id,p.id,y,0,1).principalOffered,comp.choice.released);
 assert.equal(stress(c.id,p.id,y,0,0).relativeUnitValue,comp.equalValue);
}
assert.equal(reviewEconomics({scenario:'flat',policy:'end',year:5}).fewer,7);
assert.equal(reviewEconomics({scenario:'flat',policy:'end',year:20}).firstLower,2);
assert.equal(reviewEconomics({scenario:'flat',policy:'end',year:20}).firstNetBurn,0);
assert.equal(reviewEconomics({scenario:'scale',policy:'end',year:20}).firstNetBurn,17);
assert.ok(compare('flat','end',20).choice.supply>stats.supply);
assert.throws(()=>stress('flat','end',1,0,NaN));
assert.throws(()=>stress('flat','end',1,2,0));
assert.throws(()=>reviewEconomics({scenario:'flat',policy:'end',year:2}));
assert.throws(()=>yearRow('__proto__','keep',1));
assert.throws(()=>yearRow('flat','unknown',1));
assert.throws(()=>yearRow('flat','end',21));
console.log('Passed 96 economic reviews, technical hold precedence, stress calculations and input bounds.');
import {agentDemand,immediateBudget} from '../sgm/economic-review.mjs';
assert.deepEqual(agentDemand('flat','end',20,10),{gapXdr:14649902,agents:122083});
assert.deepEqual(agentDemand('scale','end',20,10),{gapXdr:0,agents:0});
for(const n of [NaN,Infinity,-10,0,10001,'1'])assert.throws(()=>agentDemand('flat','end',20,n));
assert.equal(immediateBudget('flat',1),349775);
assert.equal(immediateBudget('flat',5),1829986);
for(const y of horizons)for(const s of ['free','costly']){
 assert.ok(Math.abs(immediateBudget('flat',y)-immediateBudget(s,y))<=1);
}
