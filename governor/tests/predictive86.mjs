import assert from 'node:assert/strict';
import {forecast,methods,valid,train} from '../predictive86/model.mjs';
import {controls} from '../predictive86/controls.mjs';
import {lock} from '../predictive86/lock.mjs';
import {score,contrast} from '../predictive86/grade.mjs';
import m from '../predictive86/model.json' with {type:'json'};
import fixed from '../predictive86/lock.json' with {type:'json'};
import inputs from '../predictive86/inputs.json' with {type:'json'};
import data from '../predictive86/training.json' with {type:'json'};
import titles from '../predictive86/titles.json' with {type:'json'};
const cuts=['07','09','11'].map(m=>Date.parse('2026-'+m+'-01T00:00:00Z')/1000);
assert.deepEqual(lock(),fixed);
assert.throws(()=>train([[...data.fit[0].slice(0,-1),4]],titles.features));
assert.throws(()=>train([],titles.features.slice(1)));
const ids=new Set();
function once(k){assert(!ids.has(k));ids.add(k)}
for(const [i,rows] of [data.fit,data.tune,data.calibrate].entries()){
 const a=inputs.training[i];
 assert.equal(a.length,rows.length);
 rows.forEach((r,j)=>{
  const [t,id,k]=a[j];
  assert.ok(valid(r.slice(0,-1))&&r.at(-1)>=0&&r.at(-1)<4);
  assert.equal(!id,r[0]===2);
  assert.ok(!i||t>=cuts[i-1]);
  assert.ok(t+604800+(id?0:25200)<cuts[i]);
  assert.ok(!j||t>=a[j-1][0]);
  once(id||t+'/'+k);
 });
}
assert.equal(inputs.test.length,630);
assert.equal(inputs.forward.length,39);
assert.equal(fixed.finish-fixed.start,604800);
for(const [t,start,id,k,,x] of [...inputs.test,...inputs.forward]){
 assert.ok(t>=cuts[2]);assert.equal(start-t,id?0:25200);
 assert.equal(!id,x[0]===2);
 assert.ok(start===fixed.start||start+604800<fixed.asOf);
 once(id||t+'/'+k);
 const [status,...all]=forecast(m,[0,0,...x]);
 assert.deepEqual(status,[1,2]);assert.equal(all.length,methods.length);
 for(const p of all){
  const a=p.slice(0,4);assert.equal(a.reduce((a,b)=>a+b),10000);
  assert.ok(a.every(n=>Number.isSafeInteger(n)&&n>=0));
  assert.ok(p[4]>=1&&p[4]<=15&&p[4]&(1<<a.indexOf(Math.max(...a))));
 }
}
assert.deepEqual(controls.slice(0,9).map(c=>forecast(m,c)[0][0]),[0,3,0,1,3,4,0,2,1]);
for(const c of controls.slice(9,27))assert.deepEqual(forecast(m,c),[[0,2]]);
assert.deepEqual(contrast({rows:[],excluded:{}}),{supported:0,excluded:{}});
const example=contrast({rows:[[3,1,0,[[0,1,0,1],[1,0,1,0]]]],excluded:{}});
assert.equal(example.diff,.5);assert.equal(example.previous,-.5);assert.deepEqual(example.bounds,[0,1]);
const perfect=score([{start:604800,y:1,pred:methods.map(()=>[0,10000,0,0,2])}]);
assert.equal(perfect.metrics[0].brier,0);assert.equal(perfect.metrics[0].joint,0);
assert.equal(perfect.metrics[0].coverage,1);assert.equal(perfect.beatsFrequencies,false);
console.log('Passed split, fit, lock, hold, calibration set, forecast and scoring checks');
