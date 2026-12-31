import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,record,questions,manifest,encodeWorld,pick,category} from '../premium36/replay.mjs';
import {f,worlds,trace,vector,plans,anchor,prepare,flows,opening,target,unit,floor} from '../premium36/economy.mjs';
import {grade,summary,riskAlone,evidence,gridCsv,pathsCsv,decisionsCsv} from '../premium36/analysis.mjs';
import {studyRisk} from '../valuation35/stress.mjs';
import {verify} from '../premium36/receipt.mjs';
import {review} from '../premium36/review.mjs';
import saved from '../premium36/receipt.json' with {type:'json'};
import archive from '../premium36/summary.json' with {type:'json'};
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
for(const [file,sha] of Object.entries(manifest.files))assert.equal(await digest(read(file)),sha,file);
const study=await run(),g=grade(study),s=evidence(study);
assert.equal(study.hash,archive.hash);
assert.equal(await digest(record(study)),archive.record);
const cert=await verify(saved,study,true);
assert.ok(cert.complete&&cert.count===52&&cert.done===20);
const wrong={...saved,body:(saved.body.startsWith('00')?'ff':'00')+saved.body.slice(2)};
await assert.rejects(verify(wrong,study,true));
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify(saved,{...study,hash:'00'.repeat(32)},true));
const changed={...study,rows:structuredClone(study.rows)};
changed.rows[0].intent=(changed.rows[0].intent+1)%5;
await assert.rejects(verify(saved,changed,true));
assert.throws(()=>record(study,19,1));
assert.throws(()=>encodeWorld(study.all[0].slice(1)));
const trained=new Set(read('premium36/lessons.txt','utf8').trim().split('\n').filter(Boolean).map(x=>x.toLowerCase()));
assert.equal(trained.size,150);assert.equal(new Set(questions.map(x=>x.text)).size,52);
assert.ok(questions.every(q=>!trained.has(q.text.toLowerCase())));
assert.deepEqual(g.scores,{goal:32,raw:34,exact:35,joint:27,required:28,supplied:16,missed:11,unwarranted:3,misrouted:1,alwaysWithhold:22,regressions:2});
assert.deepEqual(g.errors,['P05','P07','P09','P12','P18','P28','P30','P31','P32','P33','P39','P44','P46','P49','P50']);
for(const row of g.rows){
 const permitted=pick(study.grids[row.world],row.allow,row.intent);
 assert.equal(row.plan,category(plans[permitted])===row.raw?permitted:-1);
 assert.equal(review(study,row).status,'withheld');
}
const form={goal:2,source:'net collected fees',independent:true,fullUnlock:true,noNewAwards:true,priorMaturity:true,
 wrappersReconciled:true,noStakeVotes:true,capacity:true,providerBudget:true,liquidity:true,recovery:true,paidSales:true,
 matchedComparison:true,independentPricing:true,conversionReceipts:true,attributionLower:1,compressionLowerBp:200};
const row=id=>g.rows.find(r=>r.id===id);
assert.equal(review(study,row('P08'),form).status,'research only');
for(const k of Object.keys(form))assert.equal(review(study,row('P08'),{...form,[k]:null}).status,'withheld');
assert.match(review(study,row('P31'),form).reason,/Wrapper/);
assert.match(review(study,row('P05'),form).reason,/modeled/);
assert.match(review(study,row('P12'),form).reason,/mismatch/);
assert.equal(review(study,row('P08'),{...form,attributionLower:.9999}).status,'withheld');
assert.equal(review(study,row('P08'),{...form,compressionLowerBp:199}).status,'withheld');
assert.deepEqual(g.rows.slice(-2).map(r=>r.plan),[-1,-1]);
assert.equal(studyRisk(1518).reference.terminal,490);
assert.equal(plans.length,1225);
assert.equal(new Set(plans.map(p=>[p.agent,p.cloud].join('/'))).size,1225);
assert.equal(study.all.flat().length,24500);
assert.equal(s.feasible,20018);assert.equal(s.hitScenarios,10);assert.equal(s.successfulScenarios,9);
assert.deepEqual(s.robust,{count:607,leader:{id:766,minimum:3215558,weakest:740882,both:1,binding:17},maxSuccesses:1});
assert.equal(s.requirements.agents,83974);near(s.requirements.gap,503842592.743,.001);
const ratesOnly=riskAlone();
assert.equal(ratesOnly.premiumOnly.bp,348);assert.equal(ratesOnly.both.bp,377);
assert.ok(ratesOnly.premiumOnly.former<1&&ratesOnly.both.former>=1&&ratesOnly.both.first<1);
const baseline=trace(worlds[0],0);
for(const [i,a] of baseline.annual.entries()){
 const b=anchor.annual[i];
 for(const key of ['old','unpaid','earned','change','former','liquid'])near(a[key],b[key]);
 near(a.e,b.exit);near(a.hSupply,b.stake);near(a.exit,b.market);near(a.premium,0);
}
for(const [i,grid] of study.grids.entries()){
 const good=study.all[i].filter(Boolean);
 assert.equal(grid.eligible,good.length);
 assert.equal(grid.hits,good.filter(x=>x.flags&1).length);
 assert.equal(grid.dual,good.filter(x=>(x.flags&3)===3).length);
 assert.equal(grid.annual,good.filter(x=>x.flags===7).length);
 for(const a of good){
   assert.ok(a.space>=0&&a.first<=0&&a.liquid>=1e6);
   if(!i)assert.equal(a.lift,0);
   if(a.flags&1)assert.ok(plans[grid.picks[0].id].total<=plans[a.id].total);
   if((a.flags&3)===3){
     assert.ok(plans[grid.picks[1].id].total<=plans[a.id].total);
     assert.ok(grid.picks[2].price>=a.price&&a.former>=1e6);
   }
   assert.ok(grid.picks[3].price>=a.price);
 }
}
const identity=trace(worlds[8],528),a=summary(identity);
near(a.extraBudget,8000000);near(a.premium,.496746976);near(a.minShare,.983020959);near(a.minBp,195.27989);
near(a.demand+a.confidence,a.premium);near(a.riskValue,opening*.25);
assert.ok(a.both&&a.weakest>=1&&a.floorAnniversary<1);
assert.ok(summary(trace(worlds[15],528)).weakest<1);
near(summary(trace(worlds[15],528)).premium,a.premium);
assert.equal(s.results[2].bestPremium.lift,391704);
assert.equal(s.results[2].leastParity.id,378);
const lower=summary(trace(worlds[2],378));
assert.ok(lower.parity&&!lower.meetsPremium&&lower.price>floor&&lower.firstFormer<1);
assert.equal(s.results[12].dual,0);assert.equal(s.results[12].hits,8);
for(const [unique,expected] of [[a.minShare-.00001,false],[a.minShare+.00001,true]]){
 assert.equal(summary(trace(vector({unique,bp:200}),528)).meetsPremium,expected);
}
for(const [bp,expected] of [[a.minBp-.01,false],[a.minBp+.01,true]]){
 assert.equal(summary(trace(vector({bp}),528)).meetsPremium,expected);
}
const prepay=prepare(vector({bp:200,fresh:0})),bid=prepare(vector({bp:200,bids:.2}));
for(let i=0;i<=240;i++){
 const p=plans[528],x=flows(identity.v,p,i),y=flows(bid,p,i),z=flows(prepay,p,i);
 near(x.cash,y.cash);near(x.control,y.control);near(x.shared,y.shared);
 near(x.cash-z.cash,x.rent*.5/12);near(x.control,z.control);
 near(x.retire+x.ai+x.nodes+x.campaign,62*x.n);
 near(x.campaign*12,3500000+unit*p.total);
 near(x.exit-x.shared,x.risk+x.attributed);
}
for(const y of identity.annual)near(y.hSupply-y.e,y.earned-y.unpaid-y.stakeBurn+y.exitBurn);
assert.throws(()=>prepare(vector({unique:1.01})));
assert.throws(()=>prepare(vector({bp:1000})));
assert.throws(()=>prepare(vector({cost:NaN})));
assert.equal(gridCsv(study).trim().split('\r\n').length,24501);
assert.equal(decisionsCsv(study).trim().split('\r\n').length,53);
assert.equal(pathsCsv(study).trim().split('\r\n').length,1721);
console.log('Authenticated 24,500 economic cases, reproduced Phase 35 and tested all 52 decisions and independent review.');
