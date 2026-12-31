import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,record,verifyInputs,manifest,guard,evidence,inspect,cases as claims} from '../investigate33/replay.mjs';
import {score,key,exportCases,exportPolicies,stress} from '../investigate33/score.mjs';
import {cases,policy,packed,evaluate,eligible} from '../investigate33/economy.mjs';
import {rowAt,replay,plans} from '../revenue/replay.mjs';
import {verifyTip,sample,proof,verifyLedger} from '../investigate33/ledger.mjs';
import {verify} from '../investigate33/receipt.mjs';
import {verify as verifyFirst} from '../investigate33/direct.mjs';
import {totals} from '../ledger32/replay.mjs';
const json=f=>JSON.parse(read(f));
await verifyInputs();
for(const [path,pin] of Object.entries(manifest.files))assert.equal(await digest(read(path)),pin);
const summary=json('investigate33/summary.json'),train=json('investigate33/train.json');
const prior=json('ledger32/blocks.json');
assert.equal(train.length,254);
assert.equal(new Set(train.map(x=>x.text)).size,144);
const phrases=new Set(train.map(x=>x.text));
for(const row of train){
  assert.ok(row.start>=41215000&&row.end<=41215479);
  const v=totals(prior.slice(row.start-41215000,row.end-41215000+1))[row.metric];
  assert.equal(row.finding,row.route===5?2:Number(v!==BigInt(row.amount)));
  if(row.finding)assert.equal(row.action,row.finding-1);
}
const weights=read('investigate33/weights.csv','utf8').trim().split('\n');
assert.equal(weights.length,11);
for(const v of weights)assert.ok(v.split(',').length===577&&v.split(',').every(x=>Number.isSafeInteger(Number(x))));
assert.equal(sample.length,897);
assert.deepEqual(sample.slice(0,631),prior.slice(735));
assert.deepEqual(totals(sample.slice(631)).map(String),['0','6062187310','20993793886707','2640000','6059547310']);
assert.equal(await verifyTip(),Date.parse(summary.ledgerTime));
await assert.rejects(verifyTip({...proof,tip:'00'.repeat(32)}));
await assert.rejects(verifyTip({...proof,certificate:proof.certificate.slice(0,180)}));
await assert.rejects(verifyLedger(async()=>[Uint8Array.of(1)]));
assert.equal(new Set(claims.map(r=>r.id)).size,40);
for(const [i,row] of claims.entries()){
 assert.ok(!phrases.has(row.text));assert.equal(row.id,key[i].id);
 if(i<36)assert.ok(row.start>41216365&&!row.refs);
 if(i<30){
   const pair=claims[i^1];
   const {amount,...left}=row,{amount:other,...right}=pair;
   assert.deepEqual({...left,id:''},{...right,id:''});assert.notEqual(amount,other);
   assert.notEqual(key[i].finding,key[i^1].finding);
 }
 assert.equal(inspect(row,key[i].route),key[i].finding);
 if(i>=36){
   const earlier=json('ledger32/claims.json')[[10,11,20,21][i-36]];
   assert.deepEqual([row.text,row.refs,row.metric,row.amount],[earlier.text,earlier.heights,earlier.metric,earlier.amount]);
 }
}
for(const c of [{end:41216632},{amount:'1e8'},{metric:6},{start:-1},{refs:[1,1]}]){
 assert.equal(evidence({...claims[0],...c}),null);
}
for(let a=0;a<5;a++){assert.equal(guard(1,a),0);assert.equal(guard(2,a),1);assert.equal(guard(0,a),a)}
const s=await run(),{fresh,known}=score(s);
assert.deepEqual([fresh.priorRoute,fresh.route,fresh.priorFinding,fresh.finding,fresh.guarded,fresh.complete],[29,31,30,32,28,27]);
assert.deepEqual([fresh.falseSupport,fresh.falseReject,fresh.unsafe,fresh.goalsMet,fresh.wrongGoal,fresh.missed],[0,0,0,9,4,2]);
assert.deepEqual([known.priorFinding,known.complete],[0,4]);
assert.equal(s.hash,summary.plans);
assert.equal(await digest(packed(s.grid)),s.hash);
const g=s.grid[0];
assert.deepEqual([g.funded,g.down,g.floor95,g.parity],[12491,9767,364,27]);
assert.deepEqual(g.picks.map(p=>[p.product,p.cents]),[[2,3866],[0,8028],[0,8054],[0,7691]]);
assert.equal(evaluate(0,0,8027).former,999978);
assert.equal(evaluate(0,0,8028).former,1000141);
assert.equal(evaluate(0,0,8054).former,1004425);
assert.equal(evaluate(0,0,8055),null);
for(let cents=8028;cents<=8054;cents++){
 const p=evaluate(0,0,cents);
 assert.ok(eligible(p)&&p.former>=1e6);
}
assert.ok(s.grid[1].picks.every(x=>x===null));
assert.ok(s.grid[11].picks.every(x=>x===null));
assert.equal(stress(s).filter(r=>r.passes).length,3);
assert.equal(stress(s).filter(r=>r.adaptive).length,4);
const older=replay();
for(const [w] of cases.entries()){
 for(const p of plans.filter(p=>p.route===1)){
    const v=rowAt(older,w,p.id),r=evaluate(w,p.product,p.fee*100);
    if(v.valid!==1||v.shortfall>0){assert.equal(r,null);continue}
    assert.deepEqual([r.first,r.liquid,r.former,r.years,r.supply20],[v.exitNet1,v.liquid20,v.staker20,v.yearsDown,v.supply20]);
 }
 for(const p of s.grid[w].picks.filter(Boolean)){
   const {annual,margin,history}=policy(w,p);
   assert.ok(margin>=5-1e-6&&history.length===20&&history.every(h=>h.change<0));
   assert.ok(Math.abs(annual.nodes+annual.ai+annual.retire-annual.collect)<1e-5);
 }
}
assert.equal(exportCases(s).trim().split('\r\n').length,41);
assert.equal(exportPolicies(s).trim().split('\r\n').length,49);
const original=json('investigate33/first-receipt.json');
const first=await verifyFirst(original,s,true);
assert.deepEqual([first.count,first.state,first.attempts,first.verified],[0,3,3,0]);
await assert.rejects(verify(original,s,true));
console.log('Input isolation, matched controls, fee limits, 12 grids and the stopped first run verified.');
const signed=json('investigate33/receipt.json'),result=await verify(signed,s,true);
assert.deepEqual([result.count,result.state,result.attempts,result.verified,result.done],[40,2,0,897,12]);
assert.equal(result.hash,await digest(record(s)));
assert.equal(result.hash,summary.decisions);
await assert.rejects(verify({...signed,body:'00'+signed.body.slice(2)},s,true));
await assert.rejects(verify({...signed,canister:original.canister},s,true));
await assert.rejects(verify(signed,{...s,hash:'00'.repeat(32)},true));
const altered=structuredClone(s);altered.rows[0].guarded^=1;await assert.rejects(verify(signed,altered,true));
console.log('All signed investigations matched. Rejected altered decisions, policy digest and canister identity.');
