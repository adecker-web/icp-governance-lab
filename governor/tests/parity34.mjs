import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,record,encodeGrid,guard,manifest,questions} from '../parity34/replay.mjs';
import {cases,f,evaluate,inputs,maximumFee,minimumSaving,trace,buffer,rules} from '../parity34/economy.mjs';
import {proposal} from '../cashflow/model.mjs';
import {checkPlan,score,stress,forecasts,evaluations} from '../parity34/score.mjs';
import {valuationStudy,premium} from '../parity34/valuation.mjs';
import {screen,requiredE8s} from '../parity34/review.mjs';
import {verify} from '../parity34/receipt.mjs';
import saved from '../parity34/receipt.json' with {type:'json'};
import summary from '../parity34/summary.json' with {type:'json'};
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
for(const [file,sha] of Object.entries(manifest.files))assert.equal(await digest(read(file)),sha,file);
const study=await run(),w=study.worlds[0],s=cases[0],p=w.picks;
assert.deepEqual(cases.map(s=>s[0]),rules.scenarios);
assert.equal(w.funded,11683);assert.equal(w.clears,142);
assert.ok(study.worlds[1].picks.every(x=>!x)&&study.worlds[11].picks.every(x=>!x));
assert.equal(study.hash,summary.grid);
assert.equal(await digest(record(study)),summary.record);
const cert=await verify(saved,study,true);
assert.ok(cert.complete&&cert.count===40&&cert.done===12);
const wrong={...saved,body:'00'+saved.body.slice(2)};
if(wrong.body===saved.body)wrong.body='ff'+saved.body.slice(2);
await assert.rejects(verify(wrong,study,true));
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify(saved,{...study,hash:'00'.repeat(32)},true));
const changed=structuredClone(study);changed.rows[0].intent=4;
await assert.rejects(verify(saved,changed,true));
assert.throws(()=>record(study,11,1));
assert.throws(()=>encodeGrid(study.worlds.slice(1)));
const trained=new Set(read('parity34/lessons.txt','utf8').trim().split('\n').filter(Boolean).map(x=>x.toLowerCase()));
assert.equal(trained.size,100);assert.equal(new Set(questions.map(x=>x.text)).size,40);
assert.ok(questions.every(q=>!trained.has(q.text.toLowerCase())));
const {metrics,errors,judgements}=score(study.rows);
assert.deepEqual(metrics,{goals:34,raw:32,guarded:33,needed:20,eligibleCorrect:15,unnecessary:2,missed:5,wrongRoute:0,alwaysWithhold:20});
assert.deepEqual(errors,['H02','H03','H17','H23','H24','H34','H36']);
for(let mask=0;mask<16;mask++)for(let i=0;i<5;i++)for(let a=0;a<5;a++){
 const pick=guard(mask,i,a);assert.ok(pick===4||(pick===i&&pick===a&&(mask&(1<<a))));
}
// Independently compare every unchanged-cost case with the corrected Phase 33 path.
let funded=0;
for(let k=0;k<3;k++)for(let c=0;c<=10000;c++){
 const ref=proposal(2,k,c),now=evaluate(s,k,49000,c,0);
 assert.equal(!!ref,!!now);
 if(!now)continue;
 funded++;near(now.first,ref.first,1e-5);near(now.former,ref.former);near(now.liquid,ref.liquid);
 near(now.retire*12,ref.retire,1e-5);
}
assert.equal(funded,w.funded);
assert.deepEqual([p[0].cents,p[0].saved,p[1].n,p[3].cents,p[4].former],[8313,259,50569,8454,963030]);
assert.equal(maximumFee(inputs(s,0)),8054);
assert.equal(minimumSaving(inputs(s,0),8313),259);
assert.equal(evaluate(s,0,49000,8313,258),null);
assert.ok(evaluate(s,0,49000,8312,258).former<1);
assert.ok(evaluate(s,0,50568,8054,0).former<1);
assert.ok(!evaluate(s,0,49000,8455,400));
assert.ok(!evaluate(s,0,49000,8455,401));
assert.ok(!evaluate(s,0,49000,2000,0));
assert.ok(!evaluate(s,0,49000,8054.2,400));
for(const [i,world] of study.worlds.entries())for(const [j,x] of world.picks.entries()){
 if(!x)continue;
 const r=trace(cases[i],x),d=trace(cases[i],x,true);
 assert.ok(r.down===20&&r.seller>=5-1e-9&&r.liquid>=1&&r.retire>=0);
 near(r.retire+r.ai+r.nodes,r.capture,1e-6);
 if(j!==4)assert.ok(r.former>=1);
 near(r.former,x.former/1e6,.000000501);
 if(x.g){
    assert.ok(r.worst>=1-1e-12&&r.reserve>=0);
    assert.equal(trace(cases[i],{...x,g:0}).exit,r.exit);
    if(j===2){
       assert.ok(d.down===20&&d.worst>=1-1e-12&&d.reserve>=0);
       assert.ok(Math.min(d.worst,r.worst)*(1+(x.g-1)/1e6)/(1+x.g/1e6)<1);
       assert.ok(d.history.every(h=>h.liquid>=1)&&r.history.every(h=>h.liquid>=1));
    }
 }
}
assert.ok(checkPlan(s,p[0]).fixedPass&&!checkPlan(s,p[0]).repricedPass);
assert.ok(checkPlan(s,p[3]).fixed.exit<f.locked);
assert.equal(checkPlan(cases[1],p[1]),null);
assert.deepEqual(stress(p[3]),{fixedPass:3,repricedPass:0,bothHeld:0});
near(trace(s,p[2]).transfer,94525115.12111244,1e-5);
assert.ok(buffer>31600000);
const add=valuationStudy();
assert.deepEqual([add.eligible,add.parity,add.held,add.best.cents,add.terminal.bp,add.allYears.bp],[10143,0,8269,7184,4690,9856]);
near(premium(add.best,0).former,add.best.repriced);
assert.ok(premium(add.best,4689).former<1&&premium(add.best,9855).worst<1);
assert.throws(()=>premium(add.best,-1));
// Separate post-test control. Do not change the assigned labels or test scores.
const by=id=>judgements.find(x=>x.id===id);
const review={objective:2,source:'independent-existing-icp',stakingEnds:true,principalReleased:true,
  maturityPreserved:true,wrappersReconciled:true,noDoubleCounting:true,verifiedDepositE8s:requiredE8s(p[2])};
for(const row of study.rows)assert.equal(screen(study,row,null).status,'withheld');
assert.equal(screen(study,by('H02'),{...review,objective:1}).reason,'Objective or permission mismatch');
assert.equal(screen(study,by('H36'),{...review,source:'wrapper'}).reason,'Ineligible funding source');
assert.equal(screen(study,by('H31'),review).status,'independent review only');
for(const bad of [{verifiedDepositE8s:review.verifiedDepositE8s-1n},{verifiedDepositE8s:1e20},{wrappersReconciled:false},{stakingEnds:false},{noDoubleCounting:false},{maturityPreserved:false},{principalReleased:false}]){
 assert.equal(screen(study,by('H31'),{...review,...bad}).status,'withheld');
}
assert.equal(evaluations(study).trim().split('\n').length,41);
assert.ok(forecasts(study).trim().split('\n').length>1000);
console.log('Reproduced',funded,'corrected plans, certified output, both price paths, valuation thresholds and independent review checks.');
