import assert from 'node:assert/strict';
import {fit,predict,stress} from '../direction103/model.mjs';
import {build,cluster,frame} from '../direction103/source.mjs';
import {fragility,assess} from '../direction103/grade.mjs';
import frozen from '../direction103/input.json' with {type:'json'};
import records from '../direction103/records.json' with {type:'json'};
import report from '../direction103/report.json' with {type:'json'};
import base from '../paired102/input.json' with {type:'json'};
import earlier from '../paired102/records.json' with {type:'json'};
import prior from '../paired102/report.json' with {type:'json'};
import {notes} from '../evidence101/memory.mjs';
assert.deepEqual(build(),frozen);
const lessons=frozen.train.map(t=>t.code),m=fit(lessons);
const frames=[...frozen.fresh,...frozen.replay];
assert.deepEqual(assess(notes,frames,records,prior.rows,true),report);
const bogus=structuredClone(records);
bogus[1].answer[5]++;
assert.throws(()=>assess(notes,frames,bogus,prior.rows,true));
assert.throws(()=>assess(notes,frames,records.slice(1),prior.rows));
assert.throws(()=>fit(Array(11).fill([1,1,2,1])));
for(const a of [[],[1,2,1,1],[1,1,2,2],[11,1,2,0],[1,0,3,0]])assert.throws(()=>fit([a]));
const bad=structuredClone(base.train);bad[1].e.child[2]='unknown';
assert.throws(()=>cluster(bad));
const subject=base.fresh[0];
assert.throws(()=>frame([{h:subject.t}],subject,earlier));
assert.throws(()=>frame(frozen.train,subject,[]));
const connected=structuredClone(frozen.train);
connected[0].refs.push(subject.e.parent[2]);
assert.deepEqual(frame(connected,subject,earlier).checks[0].x.slice(5),[1]);
const family=cluster(base.train);
assert.equal(family.find(v=>v.id===143071).code[0],family.find(v=>v.id===143407).code[0]);
const opposite=fit(lessons.map(([g,r,c,y])=>[g,3-r,c,1-y]));
assert.equal(predict(opposite,[1,3,0,5300,0])[1],4300);
assert.equal(predict(opposite,[1,2,4,5300,0])[1],6300);
assert.equal(predict(opposite,[2,3,0,5300,0])[1],5300);
assert.equal(predict(m,[2,2,0,5000,4650])[1],4650);
assert.equal(predict(m,[2,3,0,9100,8700])[1],10000);
for(const a of records){
 assert.deepEqual(predict(fit(lessons.toReversed()),a.x),a.answer);
 for(let j=0;j<=5;j++)assert.deepEqual(predict(m,a.x.with(2,j)),a.answer);
}
for(const role of [1,2])for(let skip=0;skip<64;skip++){
 const ids=[1,2,3,4,5,6].filter(g=>skip&(1<<(g-1)));
 const removed=fit(lessons.filter(t=>!ids.includes(t[0])));
 assert.deepEqual(stress(m,role,ids),stress(removed,role));
}
let tests=0;
const side=lessons.filter(a=>a[1]===2);
for(let mask=0;mask<1024;mask++){
 const model=fit(side.map((a,i)=>a.with(3,(mask>>i)&1)));
 for(const c of [2,3])for(const p of [0,3999,4000,4999,5000,5999,6000,10000]){
  const q=Math.max(0,p-625),x=[2,c,2,p,q];
  const a=predict(model,x),b=predict(model,x,true);
  assert.ok(q<=a[1]&&a[1]<=10000&&Math.abs(p-a[1])<=1000);
  assert.ok(Math.abs(p-b[1])<=Math.abs(p-a[1]));
  if(p<4000||p>=6000||q>=5000)assert.equal(a[1]>=5000,p>=5000);
  if(a[4]!==3)assert.equal(p,a[1]);
  tests++;
 }
}
assert.equal(fragility([]).minimum,0);
assert.equal(report.fragility.minimum,1);
console.log('Verified',tests,'boundary cases across all 1024 variant label assignments, role reversal and family exclusion.');
