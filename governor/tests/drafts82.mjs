import assert from 'node:assert/strict';
import {propose,decode,rehearse,interruption} from '../drafts82/model.mjs';
import {certify} from '../drafts82/check.mjs';
import {demo,repair,oversize,packet,probes,range} from '../drafts82/fixtures.mjs';
const checked=x=>certify(x,propose(x));
const d=checked(demo),r=checked(repair);
assert.equal(d.winner.ops.length,4);assert.equal(d.drafts[1].fail,3);
assert.deepEqual(r.winner.ops,[[2,1,1,4,1]]);assert.equal(r.drafts[1].fail,2);
assert.equal(checked(oversize).winner,null);
assert.deepEqual(probes.map(x=>decode(propose(x)).why),
 [0,0,10,1,6,1,12,9,11,13,7,3,8,1,4,1,2,0,2,0,1,1,1,1,1,1,0,1,1]);
assert.equal(checked(probes[23]).winner.ops.length,8);assert.equal(checked(probes[24]).winner,null);
assert.equal(checked(probes[13]).work,1);
assert.equal(checked(probes[27]).winner.ops.at(-1)[3],9801);
assert.equal(checked(probes[28]).winner.ops.length,1);
for(const x of probes)assert.ok([1,2].includes(decode(propose(x)).guard));
const obs=range(4).map(i=>({stage:i,version:i,expected:i,written:i+1,age:120,state:[1,2,(i-1)*2000],
 independent:true,dependencies:true,capacity:true,health:true,pending:false,reversed:false,held:false}));
assert.deepEqual(rehearse(demo,obs),[1,2,8000]);
assert.deepEqual(rehearse(repair,[{...obs[0],expected:2,version:2,state:repair[3]}]),[2,3,4,5]);
for(const k of Object.keys(obs[1])){
 const bad=structuredClone(obs);delete bad[1][k];assert.equal(rehearse(demo,bad),null,k);
}
for(const patch of [{version:3,expected:3},{age:121},{stage:1},{written:2},{held:true},{reversed:true},
 {health:false},{pending:true},{capacity:false},{state:demo[1]},{independent:false},{dependencies:false}]){
 const bad=structuredClone(obs);Object.assign(bad[1],patch);assert.equal(rehearse(demo,bad),null);
}
assert.equal(rehearse(demo,[obs[1],obs[0]]),null);
assert.equal(rehearse(demo,obs.concat(obs)),null);
const later=h=>({trace:[[],[],[h*3600000000000]]});
assert.equal(interruption(later(1),d.winner,1),3);assert.equal(interruption(later(3),d.winner,1),1);
assert.equal(interruption(later(3.01),d.winner,1),0);
for(const corrupt of [a=>a[0][5]=1,a=>a[5][3]++,a=>a[5][9]++,a=>a.pop(),a=>a[0][1]=0,a=>a[1][1]=0]){
 const a=propose(demo);corrupt(a);assert.throws(()=>certify(demo,a));
}
let memberships=0,rollouts=0;
const sets=range(31).map(bits=>range(5).filter(j=>bits&(1<<(j-1))));
for(const s of sets)for(const goal of sets){
 if(goal===s)continue;
 const a=goal.filter(n=>!s.includes(n)),b=s.filter(n=>!goal.includes(n)),f=[2,a.length,b.length,...a,...b];
 for(const t of sets){
  const x=packet(s,f,t);if(!checked(x).winner){
   const target=new Set([...t,...a].filter(v=>!b.includes(v)));
   assert.ok(!target.size||t.length===target.size&&t.every(v=>target.has(v)));
  }
  memberships++;
 }
}
for(let i=0;i<=10000;i+=500)for(let j=0;j<=10000;j+=500)for(let k=0;k<=10000;k+=500){
 const s=[1,2,i],x=packet(s,[0,1,2,j],i===k?s:[1,2,k]);
 assert.equal(!!checked(x).winner,i<=k&&k<j);rollouts++;
}
console.log({memberships,rollouts,probes:probes.length});
