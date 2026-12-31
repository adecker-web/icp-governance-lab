import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {record,proposal,review,execute,masks,ranking,replay,dataPin,proposalPin} from '../proof44/review.mjs';

const stats=await review();
assert.equal(await digest(read('formal43/Exit.lean')),'b962196fcb92d9a7cabf86b5b1cd8cac2bfaf8c13524caaec72913c4dfd2f357');
assert.equal(await digest(read('proof44/proposal.json')),proposalPin);
assert.equal(await digest(read('proof44/record.json')),dataPin);
for(const [file,sum] of Object.entries(record.source))assert.equal(await digest(read('proof44/'+file)),sum,file);
assert.equal(stats.cases,9180);
assert.equal(stats.rejected,133);
assert.equal(stats.test.cases,3160);
assert.equal(stats.test.rejected,48);
assert.deepEqual(stats.test.counts,{
 plain:{correct:4,weak:8,strict:0,attempts:22},
 common:{correct:6,weak:2,strict:4,attempts:20},
 guided:{correct:7,weak:0,strict:5,attempts:17}
});
assert.deepEqual(stats.train.counts,{
 plain:{correct:6,weak:17,strict:0,attempts:44},
 common:{correct:14,weak:3,strict:6,attempts:36},
 guided:{correct:21,weak:0,strict:2,attempts:25}
});
assert.deepEqual(stats.test.subset.filter(r=>r.guided.length>1).map(r=>r.pair),['MI','NW','NC','CI','VN']);
const hist=Array.from({length:8},(_,mask)=>stats.train.subset.filter(r=>r.mask===mask).length);
assert.equal(hist.indexOf(Math.max(...hist)),proposal.baseline);
assert.equal(new Set(record.roles.map(r=>r.role)).size,48);
assert.equal(new Set(record.roles.map(r=>r.text)).size,48);
assert.equal(new Set(record.roles.map(r=>r.pair)).size,35);
assert.deepEqual(stats.train.subset.map(r=>r.pair),proposal.training);
assert.deepEqual(stats.test.subset.map(r=>r.pair).sort(),[...proposal.held].sort());

for(const [part,name] of [['train','Training'],['test','Evaluation']]){
 const bytes=read('proof44/'+name+'.lean'),lean=bytes.toString();
 const evidence=record.proofs[name.toLowerCase()];
 assert.equal(await digest(bytes),evidence.digest);
 assert.doesNotMatch(lean,/\b(sorry|admit|axiom|native_decide)\b/);
 const declarations=[...lean.matchAll(/^theorem (\w+) /gm)].map(m=>m[1]);
 assert.deepEqual([...lean.matchAll(/^#print axioms (\w+)/gm)].map(m=>m[1]),declarations);
 assert.equal(declarations.length,evidence.declarations);
 for(const r of stats[part].subset){
  const [a,b]=r.pair;
  // This structural cross-check uses the known semantics, never the model scores.
  const exact='VH'.includes(a)?0:a!==b?1:a==='I'?7:3;
  assert.equal(r.mask,exact);
  assert.ok(declarations.includes('rule'+r.pair)&&declarations.includes('possible'+r.pair));
  for(const m of masks(r.pair)){
   const other=declarations.includes('reject'+r.pair+'_'+m);
   assert.equal(other,m!==r.mask);
   const custom=[m,...masks(r.pair).filter(k=>k!==m)];
   assert.equal(replay(r,custom).at(-1),r.mask);
  }
 }
}
for(const mutate of [r=>r.rows.pop(),r=>r.proofs.evaluation.axioms.push('sorryAx'),
 r=>r.rows[0].positive.j=1,r=>r.rows[0].guided.reverse().push(3),
 r=>r.rows[0].failures[0].example.paid=true,r=>r.roles[1].bits='']){
 const copy=structuredClone(record);
 mutate(copy);
 await assert.rejects(review(copy));
}
for(const mutate of [p=>p.held.pop(),p=>p.weights='',p=>p.orders.MI.reverse(),p=>p.scores.WW[0]++]){
 const copy=structuredClone(proposal);
 mutate(copy);
 await assert.rejects(review(record,copy));
}
assert.throws(()=>execute('WW',{...stats.rows[0].positive,x:0}));
assert.throws(()=>execute('WW',{...stats.rows[0].positive,j:1}));
assert.throws(()=>replay(stats.rows[0],[0,1,1,3]));
assert.throws(()=>ranking('MM',[NaN,1,2]));
const weights=Buffer.from(proposal.weights,'base64');
assert.equal(weights.length,3*577*2);
if(process.argv.includes('--refit')){
 const data=read('build/44/lab.bin');
 assert.equal(data.length,48*576*2);
 assert.equal(await digest(data),proposal.features);
 assert.deepEqual(read('build/44/record.json'),read('proof44/record.json'));
 assert.deepEqual(read('build/44/proposal.json'),read('proof44/proposal.json'));
 for(const p of Object.keys(proposal.orders)){
  const i=record.roles.findIndex(r=>r.role===p);
  assert.ok(i>=0);
  for(const [j,expected] of proposal.scores[p].entries()){
   let z=0;
   for(let k=0;k<=576;k++)z+=(k===576?256:data.readInt16LE(2*(i*576+k)))*weights.readInt16LE(2*(j*577+k));
   assert.equal(z,expected);
  }
 }
 console.log('Recomputed 105 integer condition scores from fresh decoder features');
}
console.log('All 168 conditions, 35 positive examples, evidence controls and both partitions passed');
