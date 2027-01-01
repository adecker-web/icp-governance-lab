import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {readFileSync} from 'node:fs';
import {simulate,fit,forecast} from '../transitions77/model.mjs';
import {route,decodePayload} from '../transitions77/requests.mjs';
import {input} from '../transitions77/field.mjs';
import {span,ns} from '../transitions77/history.mjs';
import {derive} from '../transitions77/prepare.mjs';
import {predict} from '../transitions77/predict.mjs';
import {grade,before,index} from '../transitions77/grade.mjs';
import {verify} from '../transitions77/api.mjs';
import {wire} from '../transitions77/wire.mjs';
const get=n=>JSON.parse(readFileSync('transitions77/'+n+'.json'));
const direct=get('direct'),encoded=get('encoded'),features=new Map(encoded.rows),training=get('training');
await verify(get('opening'));
const rows=get('requests'),all=derive(rows,get('prestate'),direct,encoded),inputs=new Map(all.map(v=>[v.id,v]));
assert.equal(training.cutoff,Math.min(...rows.filter(r=>r.id>145000).map(r=>r.filed)));
const eligible=rows.filter(r=>r.id<=145000&&r.filed+span<training.cutoff&&inputs.get(r.id).x);
assert.deepEqual(training.records.map(r=>r[0]),eligible.map(r=>r.id));
for(const [j,[id,record]] of training.records.entries()){
 const q=inputs.get(id),r=index.get(id);
 assert.ok(BigInt(record.ns)<=ns(r.filed+span)&&BigInt(before.get(id).ns)<ns(r.filed));
 assert.deepEqual(training.data[j],[...q.x,Number(!same(record.value,q.target))]);
}
const m=fit(training.data);
assert.deepEqual(m,get('model'));
for(let k=0;k<3;k++)for(let c=0;c<6;c++)for(let g=0;g<16;g++){
 const p=forecast(m,[k,c,g]);
 assert.equal(p.length,4);assert.ok(p.every(x=>Number.isInteger(x)&&x>=0&&x<=10000));
}
assert.deepEqual(forecast(m,[0,6,0]),[]);
const p=get('predictions'),after=get('after');
assert.deepEqual(p,predict());assert.deepEqual(grade(p,after),get('results'));
const changed=structuredClone(p);changed.rows[0].risk[0]++;
assert.throws(()=>grade(changed,after));
const incorrect=structuredClone(after);incorrect[0].after.ns=String(ns(index.get(incorrect[0].id).filed+span)+1n);
assert.throws(()=>grade(p,incorrect));
const r=rows.find(r=>r.kind==='guest'&&direct.records.some(x=>x[0]===r.id&&x[1]==='matched'));
const proof=direct.records.find(x=>x[0]===r.id),b=before.get(r.id);
for(const [row,prior,evidence] of [[r,null,proof],[r,{...b,ns:String(ns(r.filed))},proof],[r,b,[r.id,'metadataMismatch']],
 [r,b,[r.id,'matched',[31,proof[2][1]]]],[r,b,[r.id,'matched',[11,'AQI=']]], [{...r,args:{...r.args,extra:true}},b,proof],
 [{...r,args:{...r.args,replica_version_id:''}},b,[r.id,'unavailable']],[{...r,args:{}},b,[r.id,'unavailable']]]){
 assert.ok(input(row,prior,evidence,features).exclude);
}
assert.throws(()=>decodePayload(11,Buffer.from([0,1,2])));
for(const bytes of [[0],[11],[10,4,0],[8,128],Array(12).fill(255)])assert.throws(()=>wire(bytes));
assert.equal(route({Motion:{motion_text:'Update subnet to version X'}}),'motion');
assert.equal(route({ExecuteNnsFunction:{nns_function:31}}),'members');
assert.equal(route({ExecuteNnsFunction:{nns_function:11}}),'guest');
assert.equal(route({ExecuteNnsFunction:{nns_function:801}}),'other');
assert.deepEqual(simulate([3]),[2]);
for(const v of [[],[1,0,3],[0,1,2,3,4,5,6],[3,0],[2,1,1,0,1,1],[2,1,0,1,1,1],
 [2,1,0,1,1,2],[2,1,1,1,1,3,3],[2,3,1,1,1,2,2,4,1],[2,2,0,0,1,2]])assert.deepEqual(simulate(v),[0]);
const nodes=[1,2,3,4,5];
const set=n=>nodes.filter(i=>n&(1<<(i-1)));
let membership=0;
for(let i=0;i<32;i++)for(let j=0;j<32;j++)for(let k=0;k<32;k++){
 const a=set(i),b=set(j),c=set(k),answer=set((i|j)&~k);
 const valid=i&&(j||k)&&!(i&j)&&(k&i)===k&&answer.length;
 assert.deepEqual(simulate([2,a.length,b.length,c.length,...a,...b,...c]),valid?[1,...answer]:[0]);
 membership++;
}
let engines=0;
for(const prev of [0,1,5000,9999,10000,10001])for(const next of [0,1,5000,9999,10000,10001]){
 for(const a of [1,2,3])for(const b of [1,2,3]){
  const ok=prev<=10000&&next<=10000&&((a===1&&b===2)||([0,10000].includes(prev)&&a===(prev===0?1:2)));
  assert.deepEqual(simulate([0,1,2,prev,a,b,next]),ok?[1,a,b,next]:[0]);engines++;
 }
}
const reasons=get('diagnosis').reasons;
assert.equal(reasons.filter(r=>r[1]==='unexplained').length,0);
assert.equal(reasons.length,get('results').overall.errors);
console.log('Verified frozen model and forecasts, provenance checks,',membership,'membership combinations,',engines,'rollout combinations.');
