import assert from 'node:assert/strict';
import input from '../forecast87/input.json' with {type:'json'};
import data from '../forecast87/training.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import m from '../forecast87/model.json' with {type:'json'};
import fixed from '../forecast87/lock.json' with {type:'json'};
import {valid,states,methods,forecast,query,raw,keys,cells} from '../forecast87/model.mjs';
import {fit} from '../forecast87/train.mjs';
import {probes} from '../forecast87/controls.mjs';
import {lock} from '../forecast87/lock.mjs';
import {score} from '../forecast87/grade.mjs';
const days=86400,cut=t=>Date.parse('2026-'+t+'-01T00:00:00Z')/1000;
const groups=input.releaseGroups.flat();assert.equal(new Set(groups).size,groups.length);
assert.equal(new Set(notes.list.map(r=>r.version)).size,notes.list.length);
assert.deepEqual(lock(),fixed);
const ids=new Set();
for(const [b,rows] of [...data,input.test,input.forward].entries()){
 const releases=new Map();
 for(const r of rows){
  const [t,k,x]=r,g=x[0],d=notes.list[x[24]-1];
  const bounds=[0,cut('04'),cut('07'),cut(g?'11':'10'),fixed.asOf,Infinity];
  assert.ok(valid(x)&&t>=bounds[b]&&t+25200+(g?7:1)*days<bounds[b+1]);
  assert.equal(t%days,18000);assert.equal(x[1],new Date(t*1000).getUTCDay());
  assert.ok(!d||d.filed<t);
  if(!g){
   assert.ok(d.id===k&&d.filed>=bounds[b]&&input.releaseGroups[b].includes(k));
   assert.ok(t-d.filed<=21*days);
   releases.set(k,1+(releases.get(k)??0));
  }
  if(b<3)assert.equal(r.length,4);else assert.equal(r.length,5);
  const id=[t,k,g].join('/');assert.ok(!ids.has(id));ids.add(id);
  for(let j=0;j<4;j++)assert.ok(keys(x,m.documents,j).every(v=>v>=0&&v<cells));
  const [gate,...all]=forecast(m,query(x));
  assert.ok([1,5].includes(gate[0]));assert.equal(all.length,methods.length);
  for(const p of all){
   assert.equal(p.length,states[g].length+1);
   assert.ok(p.every(v=>Number.isInteger(v)&&v>=0));
   assert.equal(p.slice(0,-1).reduce((a,b)=>a+b),10000);
   assert.ok(p.at(-1)>0&&p.at(-1)<2**states[g].length);
  }
  const p=all[0],mask=p.at(-1),prob=Math.max(...p.slice(0,-1));
  if(gate[0]===1)assert.ok(prob>=6000&&mask===1<<p.indexOf(prob));
 }
 assert.ok([...releases.values()].every(n=>n===21));
 assert.equal(releases.size,input.releaseGroups[b]?.length??0);
}
assert.deepEqual(probes.slice(0,10).map(r=>forecast(m,r)[0][0]),[0,3,0,forecast(m,probes[3])[0][0],3,4,forecast(m,probes[3])[0][0],2,0,0]);
for(const p of probes.slice(10,39))assert.deepEqual(forecast(m,p),[[0,2]]);
const x=input.test[0][2],changed=structuredClone(m);
changed.documents[x[24]].fill(0);
assert.deepEqual(raw(changed,x)[1],raw(m,x)[1]);
const frozen=fit([data[0],[],data[2]]);
for(const g of [0,1]){
 assert.deepEqual(frozen.heads[g][0],m.heads[g][2]);
 assert.notDeepEqual(frozen.heads[g][0],m.heads[g][0]);
}
for(const k of [0,2])assert.equal(m.bounds[1][0][k],10000);
const stub=[{p:methods.map(()=>[0,10000,2]),defer:true,y:0,group:1,prior:0}];
const r=score(stub,0);
assert.equal(r.loss,1);assert.equal(r.deferred,1);assert.equal(r.issuedLoss,null);assert.equal(r.passes,false);
console.log('Time separation, group exclusions, ablations, no-label lock, gates, sets, scoring and update controls passed');
