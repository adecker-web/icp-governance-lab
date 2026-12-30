import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {replay,pack,check,worlds,policies,design as d,rank,solve,training,horizons,fields,size,cohorts,exits,handover,changes,opening} from '../optimizer/replay.mjs';
import {exportRows,reviewValue,summary} from '../sgm/holder-value.mjs';
import {yearRow} from '../sgm/economic-review.mjs';
import {digest,bytes} from '../economics/format.mjs';
import {verifyRecord} from '../optimizer/receipt.mjs';
import original from '../optimizer/history/manifest.json' with {type:'json'};
import archive from '../optimizer/history/receipt.json' with {type:'json'};
import oldSummary from '../optimizer/history/summary.json' with {type:'json'};
import manifest from '../optimizer/manifest.json' with {type:'json'};
import published from '../optimizer/summary.json' with {type:'json'};
const study=replay(),{rows,picks}=study;
assert.equal(manifest.pins,await digest(read('economics/observations.json'))+await digest(read('optimizer/design.json'))+await digest(read('optimizer/handover.json')));
assert.equal(await check(study),true);
assert.equal(size,996192);
assert.equal(handover.targetIsDiagnostic,true);
assert.deepEqual(handover.postHandover,{
 stakeWeightedVotes:false,newGovernanceRewards:false,newGovernanceStakes:false,
 withdrawablePrincipalFraction:1,preservedMaturityFraction:1,newLiquidStakingDeposits:false,
 preserveSubnetConsensus:true,fundNodeProviders:true,aiMayRaiseIssuanceLimit:false
});
assert.equal(Math.round(opening.locked),243864667);
assert.equal(Math.round(opening.legacy),114806559);
assert.equal(Math.round(opening.pending),14514);
assert.equal(exits.length,27);
assert.ok(exits.every(({id,k},i)=>k===3&&id===81+i));
// Reconstruct the original certified record from the unchanged economic rows
// and the original summary. The new ranking must never rewrite history.
const history=Buffer.alloc(996544);
history.set(bytes(original.pins));
const endRows=24*108*4*12*8;
history.set(pack(study).subarray(96,96+endRows),64);
let offset=64+endRows;
for(const selection of oldSummary)for(const key of d.pickFields){
 history.writeBigInt64LE(BigInt(selection[key]),offset);offset+=8;
}
assert.equal(offset,history.length);
assert.equal((await verifyRecord(archive,history,original,true)).hash,original.sha);
await assert.rejects(verifyRecord(archive,pack(study),manifest,true));
assert.equal(pack(study).length,size);
assert.equal(rows.length,24);
assert.deepEqual(horizons,[1,5,10,20]);
assert.equal(worlds.length-training,8);
assert.equal(new Set(policies.map(p=>[p.k,p.tariff,p.budget,p.cost].join('/'))).size,108);
assert.equal(new Set(worlds.map(x=>x.slice(1).join('/'))).size,24);
assert.equal(d.floor,.95);
assert.ok(worlds.every(w=>w.length===d.dimensions.length));
assert.deepEqual(summary(study),published);
assert.equal(exportRows(study).split('\r\n').length,10369);
let count=0;
for(const [w,t] of rows.entries())for(const [id,series] of t.entries()){
 const p=policies[id];
 for(const [h,row] of series.entries()){
  count++;
  assert.equal(row.length,fields.length);
  const [supply,claims,awards,paid,agents,providers,cost,burn,net,work,liquid,staker]=row;
  assert.ok(row.every(Number.isSafeInteger)&&supply>0&&claims>=0&&paid>0&&paid>=agents&&providers>0);
  assert.ok(burn>0&&work>0&&liquid>0&&staker>0&&cost>=0);
  if(id===0)assert.deepEqual([work,liquid,staker],[1e6,1e6,1e6]);
  if(p.k===3)assert.equal(awards,0);
  if(!p.budget||!worlds[w][4]||h===0)assert.equal(agents,0);
  if(p.k<2)assert.equal(cost,h===0?p.budget+p.cost:0);
  if(p.k===3)assert.equal(cost,(h===0?p.budget+p.cost:0)+worlds[w][9]);
  if(h>0)assert.ok(series[h-1][2]<=awards);
  if(h===0)assert.ok(Math.abs(supply-net-560133467)<=1);
 }
}
assert.equal(count,10368);
// Match the original Phase 24 paths where all assumptions coincide.
for(const [id,p] of [[0,'keep'],[54,'taper'],[81,'end']])for(const [h,y] of horizons.entries()){
 const ref=yearRow('flat',p,y);
 const [supply,claims,awards,,,,,,net]=rows[0][id][h];
 assert.deepEqual([supply,claims,awards,net],[ref.supply,ref.maturityLeft,ref.newEarned,ref.netYear]);
}
for(const w of [1,8,15,21]){
 for(let h=0;h<4;h++){
  assert.equal(rows[w][0][h][3],rows[w][6][h][3]);
  assert.ok(rows[w][6][h][0]>rows[w][0][h][0]);
 }
}
// Recompute all 12 rankings directly, using only the complete exits. A missing
// target never changes which policies enter the objective or its denominators.
for(let g=0;g<3;g++)for(const [h,year] of horizons.entries()){
 const axes=g===0?[10,11]:[g+9];
 const r=reviewValue(study,{group:g,year});
 const best=rows.slice(0,training).map(ts=>axes.map(k=>Math.max(...ts.slice(81).map(a=>a[h][k]))));
 let meeting=0,winner=-1,bestScore=-1;
 for(let p=81;p<108;p++){
  let ok=true,ratio=Infinity;
  for(let w=0;w<training;w++)for(const [j,k] of axes.entries()){
   if(rows[w][p].slice(0,h+1).some(x=>x[k]<950000))ok=false;
   ratio=Math.min(ratio,rows[w][p][h][k]/best[w][j]);
  }
  if(ok)meeting++;
  if(Math.round(ratio*1e6)>bestScore){winner=p;bestScore=Math.round(ratio*1e6)}
 }
 assert.equal(r.top.id,winner);assert.equal(r.meetingTarget,meeting);
 assert.equal(meeting,0);assert.equal(r.top.meetsTarget,false);
 assert.equal(r.top.score,bestScore);assert.equal(r.ranked.length,27);
 assert.ok(r.ranked.every(p=>policies[p.id].k===3));
 for(const [base,actual] of [[0,r.reserved],[81,r.vsBasic]]){
  const expected=rows.slice(training).map(ts=>Math.min(...axes.map(k=>Math.round(ts[winner][h][k]*1e6/ts[base][h][k]))));
  assert.deepEqual(actual.values,expected);
  assert.equal(actual.wins,expected.filter(x=>x>1e6).length);
 }
 assert.equal(r.call,'Defer');assert.equal(r.ties,1);
 assert.equal(picks[g][h][0],winner);
}
// Make every excluded policy arbitrarily attractive. It cannot win, change
// the scoring frontier, or act as a fallback when the target fails.
const controls=structuredClone(rows);
for(const table of controls)for(const series of table.slice(0,81))for(const r of series)r[10]=r[11]=999999999;
assert.deepEqual(solve(controls),picks);
const ties=structuredClone(rows);
for(const table of ties)for(const series of table.slice(81))for(const r of series)r[10]=r[11]=900000;
assert.ok(solve(ties).flat().every(([id,score,,count])=>id===81&&score===1e6&&count===0));
const shocked=structuredClone(rows);
for(const table of shocked.slice(training))for(const p of table)for(const r of p)r[10]=r[11]=1;
const again=solve(shocked);
for(let g=0;g<3;g++)for(let h=0;h<4;h++){
 assert.deepEqual(again[g][h].slice(0,4),picks[g][h].slice(0,4));
 assert.deepEqual(again[g][h].slice(4),[1,0,1e6,0]);
}
await assert.rejects(check({rows:shocked,picks}));
for(const [column,bad] of [[2,1],[1,-1],[5,0],[6,0]]){
 const invalid=structuredClone(rows);invalid[0][81][0][column]=bad;
 assert.throws(()=>solve(invalid),/Invalid exit/);
}
assert.throws(()=>changes(rows[0],54,0,0));
assert.throws(()=>changes(rows[0],81,0,54));
const fake=structuredClone(study);
fake.picks[0][3][0]=6;
assert.throws(()=>reviewValue(fake),/Ranking mismatch/);
assert.deepEqual(picks[0].map(x=>x[0]),[81,87,87,88]);
assert.deepEqual(picks[0][3],[88,894447,563058,0,444760,1,990953,6]);
assert.throws(()=>reviewValue(study,{year:7}));
assert.throws(()=>reviewValue(study,{group:cohorts.length}));
assert.throws(()=>rank(rows,0,-1));
const facts={line:'Example change',start:0,target:2000,passed:5,failed:1,tests:[0,0,0,0,0],
 before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const technical={facts,output:[1,3,0,0,0,0,37]};
assert.equal(reviewValue(study,{technical}).call,'Hold');
facts.failed=0;
assert.equal(reviewValue(study,{technical}).call,'Defer');
console.log('Verified the original certified rows, all 12 exit rankings, both benchmarks, excluded controls, stress isolation and technical holds.');
