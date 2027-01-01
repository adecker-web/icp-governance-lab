import assert from 'node:assert/strict';
import {fit,forecast,soften,mix} from '../calibrate95/model.mjs';
import {grade,checks} from '../calibrate95/grade.mjs';
import {extract,replay} from '../calibrate95/data.mjs';
import {diagnose} from '../calibrate95/diagnose.mjs';
import {lock} from '../calibrate95/lock.mjs';
import {close} from '../select88/panel.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import adoption from '../adoption93/input.json' with {type:'json'};
import input from '../calibrate95/input.json' with {type:'json'};
import audit from '../calibrate95/folds.json' with {type:'json'};
import fixed from '../calibrate95/lock.json' with {type:'json'};
import report from '../calibrate95/report.json' with {type:'json'};
import model from '../calibrate95/model.json' with {type:'json'};
import independent from '../calibrate95/independent.json' with {type:'json'};
import diag from '../calibrate95/diagnostics.json' with {type:'json'};
import thresholds from '../calibrate95/thresholds.json' with {type:'json'};

assert.deepEqual(grade(),report);assert.equal(report.status,'reject');
assert.ok(!report.promote&&!report.voting);
assert.deepEqual(lock(),fixed);assert.deepEqual(extract(),{data:input,audit});
assert.deepEqual(fit(input.train),model);
assert.throws(()=>fit([...input.train,input.train[0]]));
assert.throws(()=>fit([[1,0,0,5,1,3,2]]));
assert.equal(input.train.length,41);
assert.equal(audit.filter(r=>r.skip==='warmup').length,10);
assert.deepEqual(audit.filter(r=>r.skip==='evidence').map(r=>r.id),[142480]);
const ends=new Map(notes.list.map(d=>[d.id,close(d.filed)]));
const train=new Set(context.train.map(r=>r[0]));
for(const r of audit)assert.deepEqual(r.ids,[...train].filter(id=>ends.get(id)<r.t));
assert.ok(fixed.rows.every(r=>!train.has(r.id)));
// No decision can use an outcome before its observation window closes.
for(const id of train){
 const history=structuredClone(adoption.train),rows=structuredClone(context.train);
 const row=rows.find(r=>r[0]===id);
 row[11]=1-row[11];
 for(const a of history)if(a[0]===id){
  a[7]=row[11];
  if(!a[7])a[8]=0; // An inactive release cannot have a positive daily label.
 }
 const altered=replay(rows,history,notes.list).audit;
 for(const [i,r] of audit.entries())if(r.t<=ends.get(id))assert.deepEqual(altered[i],r);
}

// Verify the Python sweep's integer thresholds against the frozen JS blend.
const conflicts=[...input.fresh,...input.replay].filter(r=>r.x&&(r.x[1]<5000)!==(r.x[2]<5000));
assert.equal(thresholds.tested,60000);
assert.deepEqual(thresholds.cases.map(r=>r.id),conflicts.map(r=>r.id));
for(const [i,{x}] of conflicts.entries()){
 const [,p,c,lo,hi,,near]=x;
 const r=thresholds.cases[i],needed=r.neededBeforeCorrection;
 const [[,w,,q]]=forecast(model,x);
 assert.deepEqual([r.prior,r.context,r.weight],[p,c,w]);
 assert.equal(soften(9999,near,hi-lo),r.maxWeight);
 assert.equal(mix(p,c,r.maxWeight),r.minBlend);
 assert.ok(r.maxWeight<needed&&mix(p,c,needed)<5000&&mix(p,c,needed-1)>=5000);
 assert.ok(r.minFinal>=5000&&r.minFinal<=q&&q<=r.maxFinal&&r.belowCutoff===0);
}

for(const [k,g] of Object.entries(report.groups)){
 assert.deepEqual(diagnose(k),diag.groups[k]);
 assert.deepEqual(checks(g,g.releases),report.failures[k]);
 for(const [task,values] of Object.entries(independent.errors[k]))
  assert.deepEqual(Object.values(g[task].results).map(x=>[x.loss,x.abs]),values);
 assert.deepEqual(checks({...g,delay:null},g.releases),['coverage']);
 const good=structuredClone(g);good.over[4]=0;
 for(const task of ['delay','daily','active','inactive'])good[task].results.calibrated.loss=0;
 assert.deepEqual(checks(good,g.releases),[]);
 good.under[4]=1;assert.deepEqual(checks(good,g.releases),['missed starts']);
 good.under[4]=0;good.delay.results.calibrated.abs=good.delay.results.guarded94.abs+1;
 assert.deepEqual(checks(good,g.releases),['calibration']);
}
for(const bad of [null,{},[],Array(7),[0,1,2,0,4,0,0],[0,5000,4999,5000,6000,0,9],[0,-1,0,0,0,0,9],
 [1,4000,6000,5000,7000,32,8],[1,4000,6000,5000,7000,0,4.5]])assert.deepEqual(forecast(model,bad),[[0]]);
const soft=[0,7500,4900,4400,5000,32,8];
const [[ok,w,,,hold,flags]]=forecast(model,soft);
assert.equal(ok,1);assert.ok(w>0&&!hold);assert.equal(flags,3);
assert.deepEqual(forecast([],soft)[0].slice(1,5),[0,7500,7500,32]);
for(let mask=1;mask<16;mask++){
 const x=[...soft];x[5]|=mask;
 assert.deepEqual(forecast(model,x)[0].slice(1,5),[0,7500,7500,mask]);
}
let total=0;
for(const p of [0,1,4999,5000,9999,10000])for(const c of [0,1,4999,5000,9999,10000])
for(const n of [0,1,4,5,24,52])for(const lo of [0,c])for(const hi of [c,10000]){
 const width=hi-lo;
 const flags=16*Number(n<5)+32*Number(lo<5000&&hi>=5000)+64*Number(width>2000);
 for(let hard=0;hard<16;hard++){
  const [[ok,w,b,q,h],[share,used,mass,change,neg]]=forecast(model,[2,p,c,lo,hi,flags+hard,n]);
  assert.equal(ok,1);assert.ok(share<10000&&share>=0&&w>=0&&w<=share);
  assert.equal(h,hard+16*Number(!n)+32*Number(!mass));assert.equal(!mass,!used);
  assert.equal(w,h?0:soften(share,n,width));assert.equal(b,mix(p,c,w));
  assert.ok(Math.min(p,c)<=b&&b<=Math.max(p,c));
  assert.ok(change<=soften(2000,n,width));
  assert.equal(q,Math.max(0,Math.min(10000,b+(neg?-change:change))));
  if(h)assert.deepEqual([w,b,q,change],[0,p,p,0]);
  total++;
 }
}
console.log('Checked training cutoffs, grouped scores, promotion rules and',total,'boundary combinations.');
