import assert from 'node:assert/strict';
import {advise,recover} from '../replan83/model.mjs';
import {scenario,proof} from '../replan83/scenario.mjs';
import {check} from '../replan83/check.mjs';
import {step} from '../paths80/model.mjs';
import {request,roll,add,flags,probes,recoveries} from '../replan83/fixtures.mjs';
const codes=recoveries.map(([x,e])=>recover(x,e)[0][0]);
assert.deepEqual(codes,[1,2,8,8,8,10,1,3,5,6,7,4,4,4,4,4,4,4,5,5,9,9,9,9,1,1,4]);
for(const [x,e] of recoveries){
 const [status,...out]=recover(x,e);
 assert.equal(status[1],status[0]===5?1:2);
 if(!out.length)continue;
 const end=out.slice(1).reduce(step,e[1]);
 assert.deepEqual(end,x===add?[1,2,3,4,5,6,7,8,10]:[1,2,8000]);
}
for(const x of probes)assert.ok([1,2].includes(advise(x)[0][1]));
for(const v of [[11,11,0,0,1,0],[11,11,0,0,0,1],[11,11,0,0,0,2],[11,11,121,0,0,0],[11,12,0,1,0,0]]){
 const x=flags(roll,v);check(x,advise(x));assert.equal(advise(x).length,1);
}
const ops=advise(roll).slice(1);
const event=[36e11,0,1,2,3500];
assert.equal(scenario(roll,ops,event).missed,3);
assert.equal(scenario(roll,ops,event,1).status,'blocked');
assert.equal(scenario(roll,ops,event,2).status,'waited');
assert.equal(scenario(roll,ops,[36e11*3+1,...event.slice(1)]).status,'finished');
let count=0,resumed=0;
for(const k of [0,1,2])for(const h of [1,6])for(let i=0;i<=10000;i+=500)for(let j=0;j<=10000;j+=500){
 const x=request([1,2,i],[0,1,2,j]);x[0]=[k,h];const out=advise(x);
 check(x,out);count++;
 for(let l=1;l<out.length-1;l++){
  const start=out[l][3];
  for(const z of [start-1,start,start+1,j,j+1]){
   const e=proof(x,l,[1,2,z]),[s,...r]=recover(x,e);
   if(z>start&&z<j){assert.equal(s[0],1);assert.deepEqual(r.slice(1).reduce(step,e[1]),[1,2,j]);resumed++}
   else assert.equal(r.length,0);
  }
 }
}
for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]){
 const a=advise(roll);a[0][i]++;assert.throws(()=>check(roll,a));
}
console.log('Controlled inputs',probes.length,'recoveries',codes.length,'rollouts',count,'partial resumes',resumed);
