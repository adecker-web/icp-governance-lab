import assert from 'node:assert/strict';
import {aggregate,cdf,fit,forecast,interval,mix,weights} from '../adaptive99/model.mjs';
import {lock,bind} from '../adaptive99/lock.mjs';
import {grade,gates} from '../adaptive99/grade.mjs';
import {input,learn,prior,doc} from '../adaptive99/data.mjs';
import {close} from '../select88/panel.mjs';
import {end,marks,schedule} from '../survival98/model.mjs';
import training from '../survival98/training.json' with {type:'json'};
import data from '../adaptive99/input.json' with {type:'json'};
import m from '../adaptive99/model.json' with {type:'json'};
import fixed from '../adaptive99/lock.json' with {type:'json'};
import report from '../adaptive99/report.json' with {type:'json'};
assert.deepEqual(lock(),fixed);assert.deepEqual(input(),data);assert.deepEqual(grade(),report);
assert.equal(report.status,'reject');assert.equal(report.promote,false);assert.equal(report.voting,false);
assert.deepEqual(gates({...report.all,windows:524},25),['coverage']);
assert.equal(report.all.scores.nextZeros[5],0);assert.equal(report.all.scores.nextZeros[2],9);
assert.throws(()=>aggregate(data.training.lessons.slice().reverse()));
assert.throws(()=>fit({...data.training,times:[-1]}));
assert.throws(()=>aggregate([[1,0,0,0,1,1,1,...Array(8).fill(10)]]));
for(const a of data.training.audit){
 const r=training.find(v=>v.id===a.id);
 assert.ok(a.ids.every(i=>close(doc.get(i).filed)<r.t));
 assert.ok(!a.ids.includes(a.id));assert.equal(a.used,a.ids.length>=8);
}
const r=training.at(-4),started=learn(prior(training,r));
const changed=structuredClone(training);
for(const v of changed)if(close(doc.get(v.id).filed)>=r.t){v.self='100';v.peer=null}
assert.deepEqual(learn(prior(changed,r)),started);
for(const x of [[10,0,0,0,0,5,0],[10,0,2,1,0,end(2)+1,0],[0,0,1,1,1,0,1],[1000,1,1,0,1,2,1],[1,1,1,1,2,0,0],[],[1,0,2,1,0,0,NaN]])
 assert.deepEqual(forecast(m,x),[[0]]);
let checked=0;
for(const d of [1,2]){
 const h=end(d),q=interval(m.times,d);
 for(const [j,p] of [1,5,9].entries()){
  const goal=p*(m.times.length+1)*1e6;
  assert.ok(10*cdf(m.times,h,q[j])>=goal&&10*cdf(m.times,h,q[j]-1)<goal);
 }
 const points=new Set([0,h-1,h,...schedule(d),...marks.flatMap(t=>[t-1,t+1])]);
 for(const t of points)if(t>=0)for(const p of [0,1,2,4999,5000,9998,9999,10000])
 for(const c of [0,1,2,3])for(const novel of [0,1])for(const [l,s] of [[0,0],[1,0],[1,1]]){
  if(!t&&s)continue;
  const x=[p,c,d,l,novel,t,s];
  const [[ok,by,next],w,timing,stats,raw,...a]=forecast(m,x);
  assert.ok(ok&&0<=next&&next<=by&&by<=10000);
  assert.equal(w.reduce((a,b)=>a+b),10000);
  assert.ok(w.every(n=>n>=0)&&w[0]>=1250&&w[3]>=1250&&w[2]<=7500);
  if(!l)assert.equal(w[2],0);
  assert.deepEqual(timing,q);assert.deepEqual(mix(a.slice(0,4),w),raw);
  assert.deepEqual(weights(m,x),[w,stats]);
  if(t===0)assert.equal(by,p);
  if(t===h||!p)assert.equal(by,0);
  if(t<h&&p>0&&p<10000)assert.ok(next&&by<10000);
  checked++;
 }
}
const first=data.fresh[0];
assert.notEqual(bind(first).paths,bind({...first,x:[...first.x.slice(0,4),1]}).paths);
console.log('Verified',checked,'ordered forecasts, prior-only learning, interval endpoints and bounds.');
