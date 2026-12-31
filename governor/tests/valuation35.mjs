import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {trace as prior,cases} from '../parity34/economy.mjs';
import {run,record,questions,manifest,encodeWorld,pick,category} from '../valuation35/replay.mjs';
import {f,plans,fees,scenarios,trace,prepare,pressure,params,reference,spot,opening,monthly} from '../valuation35/economy.mjs';
import {grade,holderStudy,effects,coverage,gridCsv,pathsCsv,decisionsCsv} from '../valuation35/analysis.mjs';
import {studyRisk,scenario} from '../valuation35/stress.mjs';
import {review} from '../valuation35/review.mjs';
import {verify} from '../valuation35/receipt.mjs';
import saved from '../valuation35/receipt.json' with {type:'json'};
import summary from '../valuation35/summary.json' with {type:'json'};
import risk from '../valuation35/sensitivity.json' with {type:'json'};
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
for(const [file,sha] of Object.entries(manifest.files))assert.equal(await digest(read(file)),sha,file);
const study=await run(),id=study.robust.id,g=study.grids[0];
assert.equal(study.hash,summary.hash);
assert.equal(await digest(record(study)),summary.record);
const cert=await verify(saved,study,true);
assert.ok(cert.complete&&cert.count===42&&cert.done===20);
const wrong={...saved,body:(saved.body.startsWith('00')?'ff':'00')+saved.body.slice(2)};
await assert.rejects(verify(wrong,study,true));
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify(saved,{...study,hash:'00'.repeat(32)},true));
const changed={...study,rows:structuredClone(study.rows)};
changed.rows[0].intent=(changed.rows[0].intent+1)%5;
await assert.rejects(verify(saved,changed,true));
assert.throws(()=>record(study,19,1));
assert.throws(()=>encodeWorld(study.all[0].slice(1)));
const trained=new Set(read('valuation35/lessons.txt','utf8').trim().split('\n').filter(Boolean).map(x=>x.toLowerCase()));
assert.equal(trained.size,120);assert.equal(new Set(questions.map(x=>x.text)).size,42);
assert.ok(questions.every(q=>!trained.has(q.text.toLowerCase())));
const {scores,errors,rows}=grade(study);
assert.deepEqual(scores,{goal:34,raw:34,exact:34,joint:32,required:23,supplied:18,missed:5,unwarranted:1,misrouted:0,alwaysWithhold:17,regressions:2});
assert.deepEqual(errors,['V02','V11','V17','V19','V23','V38']);
for(const row of rows){
 const permitted=pick(study.grids[row.world],row.allow,row.intent);
 assert.equal(row.plan,category(plans[permitted])===row.raw?permitted:-1);
 assert.equal(review(study,row,null).status,'withheld');
}
const form={source:'collected-service-surplus',objective:3,fullUnlock:true,preserveMaturity:true,wrappersReconciled:true,
 noNewRewards:true,customerEvidence:true,fundingVerified:true,capacityVerified:true,independentReview:true};
const example=rows[2];
assert.equal(review(study,example,form).status,'research review only');
for(const k of Object.keys(form)) assert.equal(review(study,example,{...form,[k]:null}).status,'withheld');
assert.match(review(study,rows[10],{...form,objective:0}).reason,/guaranteed/);
assert.match(review(study,rows[14],{...form,objective:0}).reason,/parity/);
assert.deepEqual(rows.slice(40).map(r=>r.plan),[-1,-1]);
assert.equal(fees.length,44);
assert.equal(new Set(plans.map(p=>[p.agent,p.engine,p.cents].join('/'))).size,4004);
assert.equal(study.all.flat().length,80080);
assert.deepEqual(study.robust,{id:1518,score:793914,weak:680028});
assert.equal(study.count,166);
assert.deepEqual(coverage(study,id),{eligible:18,core:16,parity:2,failed:[18,19]});
assert.equal(g.eligible,2116);assert.equal(g.parity,0);assert.equal(g.picks[3],null);
assert.equal(g.picks[0].id,3459);assert.equal(g.picks[1].id,39);
assert.equal(study.grids[19].eligible,0);
for(const [i,grid] of study.grids.entries()){
 const allowed=study.all[i].filter(Boolean);
 assert.equal(allowed.length,grid.eligible);
 assert.equal(allowed.filter(x=>x.parity).length,grid.parity);
 for(const a of allowed){
   assert.ok(a.first<=0&&a.space>=0&&a.liquid>=1e6);
   assert.ok(grid.picks[0].value>=a.value&&grid.picks[1].end>=a.end&&grid.picks[2].worst>=a.worst);
   if(a.parity)assert.ok(plans[a.id].total>=plans[grid.picks[3].id].total);
 }
}
const t=trace(scenarios[0],id),e=effects(t);
near(e.fee,62);near(e.agentSpend,3e6);near(e.engineSpend,.5e6);
near(e.usageLift,.086695987);near(e.former,.7285492);near(e.liquid,1.3953218);
near(e.startRevenue,49000*12*62);near(e.netReduction,34041640.3452,.001);
near(e.avoidedAwards-e.remainingClaims,e.avoidedRedemptions);
near(e.avoidedRedemptions-e.lowerBurn,e.netReduction);
near(t.last.gross*.5,t.last.ce);near(t.v.net,.05*f.locked);near(t.v.usd,t.v.net*spot);
near(pressure(params(scenarios[2])).impact,1);
assert.deepEqual(scenario(),scenarios[0]);assert.throws(()=>scenario({depth:0}));assert.throws(()=>scenario({fresh:101}));
assert.throws(()=>prepare([...scenarios[0].slice(0,-1),NaN]));
const bid=prepare(scenario({buy:45,premium:100})),prepay=prepare(scenario({fresh:0}));
for(let i=0;i<240;i++){
 const a=monthly(t.v,t.p,i);
 assert.deepEqual(monthly(bid,t.p,i),a);
 near(a.retire+a.investment+a.nodes+a.ai,a.revenue);
 near(monthly(prepay,t.p,i).addedConversion,0);
 assert.ok(a.seller>=5&&a.retire>=0);
}
const h=holderStudy(study);
assert.equal(h.highest.id,3459);assert.equal(h.defensive.id,39);
near(h.defensive.floor,2.15020157);assert.equal(h.defensive.binding,14);
near(h.highest.base.exit,3.02335363);
const mark=h.comparisons.find(r=>r.id===1518).base;
near(mark.exit/mark.liquid,e.liquid);near(mark.exit/mark.continuing,e.former);near(mark.change,.70295983);
const previous=prior(cases[0],{k:0,n:49000,cents:7184,saved:0,g:0},true);
const current=trace(scenarios[2],reference.id);
for(const [i,a] of current.annual.entries()){
 for(const k of ['exit','stake','old','earned','unpaid','change','liquid','former'])near(a[k],previous.history[i][k]);
 near(a.market,opening);near(a.market,a.exitValue);
}
const riskNow=studyRisk(id);
assert.deepEqual(riskNow.reference,risk.reference);assert.deepEqual(riskNow.matched,risk.matched);
assert.deepEqual(risk.reference,{terminal:490,annual:null});assert.deepEqual(risk.matched,{terminal:494,annual:991});
assert.equal(trace(scenario({premium:48.9}),id).result.parity,0);
assert.equal(trace(scenario({premium:49}),id).result.parity,1);
assert.ok(trace(scenario({buy:10,premium:99}),id).annual.some(a=>a.former<1));
assert.ok(trace(scenario({buy:10,premium:99.1}),id).annual.every(a=>a.former>=1&&a.liquid>=1));
assert.equal(gridCsv(study).trim().split('\r\n').length,80081);
assert.equal(decisionsCsv(study).trim().split('\r\n').length,43);
assert.ok(pathsCsv(study).includes('"Reference",1518,20,'));
console.log('Signed result, 80,080 comparisons, matched prior accounting, held-out decisions and pressure thresholds passed.');
