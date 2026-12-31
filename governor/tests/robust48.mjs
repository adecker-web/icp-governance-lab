import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {archive,review,simulate} from '../robust48/review.mjs';
import {question,fork,rules,root} from '../robust48/search.mjs';
import {scenario,inspect,fixture} from '../robust48/owners.mjs';
import {digest} from '../economics/format.mjs';

const {overrides,compare:c,single:s,control,bound}=await review();
assert.deepEqual([c.paths,s.paths,c.flipped,s.flipped],[324384,395696,306548,377860]);
assert.deepEqual([bound.comparisonLower,bound.singleLower],[19,21]);
assert.equal(c.targets,s.targets);
assert.equal(c.targets,rules.length);
assert.equal(await digest(read('robust48/certificates.json')),control.lab.digest);
for(const r of [c,s]){
 assert.equal(r.position[0][1],17836);
 assert.equal(r.clean+r.flipped,r.paths);
 assert.equal(r.paths,r.nodes+1);
 assert.equal(r.depth.reduce((sum,[_,n])=>sum+n,0),r.paths);
 assert.equal(r.cleanDepth.reduce((sum,[d,n])=>sum+d*n,0),r.flipped);
}
for(const [n,flip] of [[1,0],[1,1],[17067,7],[17643,17],[17836,15]]){
 const run=simulate(overrides,n,flip);
 assert.equal(run.identified,flip);
 assert.deepEqual(run.estimate,rules[n-1]);
 assert.ok(run.steps.length<=19&&run.panels<=30);
 assert.equal(run.steps.at(-1).spent,Number(flip!==0));
}
for(const args of [[-1],[0],[17837],[1,19]])assert.throws(()=>simulate(overrides,...args));
const wrong=structuredClone(archive);
wrong.choices[0][1]++;
await assert.rejects(review(wrong),/Unexpected choices/);
const example=scenario('hidden');
assert.equal(example.outcome.support,3);
assert.equal(example.outcome.shared.length,2);
assert.equal(scenario('chain').outcome.peak,2);
assert.equal(scenario('chain').outcome.support,3);
const {seats,records}=fixture([0,0,1,2,3,4,5]);
assert.equal(inspect(seats,records,48).status,'pass');
assert.equal(inspect(seats,records.slice().reverse(),48).support,4);
assert.equal(inspect(seats,records,49).resolved,false);
for(const corrupted of [[],[{},...records],records.slice(0,-1),[...records,records[0]]]){
 assert.equal(inspect(seats,corrupted,48).status,'hold');
}
if(process.argv.includes('--full')){
 // Regenerate every browser choice with the published exceptions.
 const data=Buffer.alloc((2*c.paths-1)*4);
 let offset=0,hits=0;
 function emit(x){data.writeInt32LE(x,offset);offset+=4}
 function visit(a,b,r,node){
  if(a.length+b.length===1){emit(-1-(a[0]??b[0]));return}
  assert.ok(r>0&&a.length+b.length>1);
  if(overrides.has(node))hits++;
  const step=question(a,b,r,node,overrides);
  emit(step.q+rules.length*(1+step.k));
  const [no,yes]=fork(a,b,step);
  visit(...no,r-1,node*2);
  visit(...yes,r-1,node*2+1);
 }
 visit(...root(),19,1);
 assert.equal(hits,overrides.size);
 assert.equal(offset,data.length);
 assert.equal(await digest(data),c.digest);
 assert.deepEqual(data,read('build/48/compare.bin'));
 console.log('Browser policy reconstructed all',c.nodes,'questions and',c.paths,'terminal paths');
}
console.log('Verified both formats, error locations, shared control, negative inputs and evidence integrity');
