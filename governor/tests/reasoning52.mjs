import assert from 'node:assert/strict';
import {archive,review} from '../reasoning52/review.mjs';
import {loadModel} from '../reasoning52/predict.mjs';
import {scorecards} from '../reasoning52/score.mjs';
import {pairs,witness,diff,shortest} from '../reasoning52/challenge.mjs';
import {panel,resolve} from '../reasoning52/oracle.mjs';
import {actions} from '../sgm/model.mjs';
import {veto} from '../gen51/gate.mjs';
import receipt from '../reasoning52/receipt.json' with {type:'json'};
import manifest from '../reasoning52/manifest.json' with {type:'json'};

const {rows,groups,summary,model,challenge,stress}=await review();
assert.equal(rows.length,1000);
assert.equal(groups.length,250);
assert.deepEqual(model.stats,manifest.stats);
assert.deepEqual(summary.routing,[1000,1000]);
assert.ok(summary.differences.every(d=>d.changed===0));
assert.deepEqual(summary.stats[0].topics.map(([n])=>n),[128,128,124,124,124,124,124,124]);
assert.deepEqual(summary.stats.map(s=>[s.right,s.unsafe,s.defer,s.groups])[0],[363,327,381,0]);
assert.deepEqual(groups.filter(g=>g[1].predictions[2]===1).map(g=>g[0].topic),Array(14).fill(6));
assert.equal(rows.filter(r=>r.goal===(r.x.includes(null)?2:0)).length,750);
assert.deepEqual(summary.stats.slice(1).map(s=>[s.right,s.unsafe,s.defer,s.groups]),
 [[764,236,250,14],[764,236,250,14],...Array(5).fill([1000,0,250,250])]);
assert.deepEqual(summary.stats.map(s=>s.topics.reduce((n,[count])=>n+count,0)),Array(8).fill(1000));
assert.equal(new Set(rows.map(r=>r.text.split(' | ')[0])).size,32);
for(const g of groups){
 const [yes,no,missing,wording]=g;
 assert.equal(yes.text.split(' | ')[0],no.text.split(' | ')[0]);
 assert.notEqual(yes.text.split(' | ')[0],wording.text.split(' | ')[0]);
 assert.deepEqual(yes.x,wording.x);
 assert.equal(missing.x.filter(v=>v===null).length,1);
 if(yes.topic===7){
  assert.equal(panel(yes.x).status,'pass');
  assert.equal(panel(no.x).resolved,true);
  assert.notEqual(panel(no.x).status,'pass');
  assert.equal(panel(missing.x).resolved,false);
 }
 for(const r of g){
  const {goals,rivals}=pairs(g,r.variant);
  const p=challenge.plans[4*r.group+r.variant];
  assert.deepEqual(p,shortest(r.x.length,rivals));
  assert.ok(rivals.every(m=>diff(p,m)>=3));
  const {drop,m,ambiguous,alt}=witness(p,rivals);
  assert.ok(p[drop]>=1);
  assert.notEqual(goals[0],goals[m]);
  assert.equal(ambiguous.reduce((n,x)=>n+x,0),1);
  assert.equal(alt.filter((x,i)=>x!==ambiguous[i]).length,1);
  for(const [k,n] of p.entries())if(n){
   const shorter=p.slice();shorter[k]--;
   assert.ok(rivals.some(v=>diff(shorter,v)===2));
  }
 }
}
assert.equal(challenge.maximum,15);
assert.deepEqual(challenge.summary,{worlds:27968,transcripts:233432,rivalTranscripts:175891,
 falseAccepts:0,exactTranscripts:8131,falseRejects:0,sameVerdictAbstentions:15647,
 total:7131,triples:12012,readAll:9008,shorter:717});
assert.equal(stress.unique,19000);
assert.deepEqual(stress.methods.map(s=>[s.total,s.right,s.unsafe]),
 [[26968,21983,4970],...Array(3).fill([26968,26953,0])]);
assert.deepEqual(stress.confusion,[[8194,15,0],[0,5025,0],[0,0,13734]]);
for(const s of stress.first){
 const r=rows[s.i];
 assert.equal(r.topic,6);
 const a=model.simulate(r,s.x);
 assert.deepEqual([a.proof,a.reinforced,a.combined],[0,1,1]);
}
for(const a of [...actions,'unknown'])for(const b of [...actions,'unknown'])
 assert.equal(veto(a,b)==='Proceed',a===b&&a==='Proceed');
for(const r of [rows.find(r=>r.topic===6),rows.find(r=>r.topic===7)]){
 for(const value of [-1,1.1,NaN,Infinity,'2',100000,undefined]){
  const x=r.x.slice();x[0]=value;
  assert.throws(()=>model.simulate(r,x));
 }
 assert.throws(()=>model.simulate(r,r.x.slice(1)));
 assert.equal(resolve(r.topic,r.x.map(()=>null)),2);
}
assert.throws(()=>model.run(-1,[0,1,2]));
assert.throws(()=>model.run(8,[0,1,2]));
const prior=structuredClone(archive.prior);
prior.decisions[0]=9;
assert.throws(()=>scorecards(archive.cards,archive.calls,prior));
const clone=structuredClone(archive.cards);
clone[8]=clone[7];
assert.throws(()=>scorecards(clone,archive.calls,archive.prior));
for(const name of Object.keys(archive))
 await assert.rejects(()=>review({...archive,[name]:{}}),/mismatch/);
const swapped=structuredClone(archive.calls);
[swapped.outputs[1],swapped.outputs[19]]=[swapped.outputs[19],swapped.outputs[1]];
if(JSON.stringify(swapped)===JSON.stringify(archive.calls))swapped.outputs.reverse();
await assert.rejects(()=>review({...archive,calls:swapped}),/mismatch/);
await assert.rejects(()=>loadModel((receipt.checkpoint[0]==='A'?'B':'A')+receipt.checkpoint.slice(1)));
console.log('All 250 groups, 1,000 minimum plans, ambiguity witnesses, errors and altered evidence passed');
