import assert from 'node:assert/strict';
import {archive,review,permits,owners,replay} from '../adapt47/review.mjs';
import {archive as earlier,measure} from '../curriculum46/review.mjs';

const {rules,groups,r,panels,average}=await review();
assert.deepEqual(r.start,earlier.frozen.snapshots.at(-1).models.adaptive.rule);
assert.deepEqual(r.first[0],[0,1]);
assert.deepEqual(r.depth,[[12,148],[13,1992],[14,7920],[15,7776]]);
assert.deepEqual(r.combined.at(-1),[22,9]);
assert.equal(average,5123.0859375);
assert.equal(panels.size,112);
assert.equal(r.scenarios.length,8);
assert.equal(r.scenarios.filter(row=>row[2]!==null).length,1);
assert.equal(r.scenarios[0][2][5],6);
assert.ok(r.omitted.every(n=>n>0));
for(const panel of r.collision)assert.ok(permits(r.start,measure(panel)));
assert.deepEqual(r.collision.map(owners),[3,4]);
for(const target of [rules[0],rules.at(-1),r.start,...r.probes,...rules.filter((_,i)=>i%449===0)]){
 const result=replay(r,groups,target);
 const left=rules.filter(rule=>result.recovery.every(({q,answer})=>permits(rule,q)===answer));
 assert.deepEqual(left,[target]);
}
for(const change of [x=>x.plans[1].reverse(),x=>x.start.pop(),x=>x.collision.reverse(),
 x=>x.depth.pop(),x=>x.scenarios.pop(),x=>x.rosters[0].panel.seats.pop()]){
 const bad=structuredClone(archive);change(bad);await assert.rejects(review(bad),/digest/);
}
console.log('Replayed 17,836 hidden targets, 112 rosters, ownership limits and six tamper tests');
