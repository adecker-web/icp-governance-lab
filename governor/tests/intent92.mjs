import assert from 'node:assert/strict';
import {signals,requests,examples} from '../intent92/data.mjs';
import {codes,code,fit,forecast} from '../intent92/model.mjs';
import {probes} from '../intent92/controls.mjs';
import {grade,checks} from '../intent92/grade.mjs';
import model from '../intent92/model.json' with {type:'json'};
import data from '../intent92/input.json' with {type:'json'};
import report from '../intent92/report.json' with {type:'json'};
import {DAY,ns} from '../stall89/data.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
const t=1798866060,doc={version:'a'.repeat(40),text:'GuestOS base changes. Name',filed:t-2*DAY};
const peer={...doc,version:'b'.repeat(40),filed:doc.filed-DAY};
const later={...peer,version:'c'.repeat(40),filed:t};
const file=(r,time,tracked=true)=>[145801,time,'deploy','','','',
 {subnet_id:tracked?keys[0].slice('subnet_record_'.length):'external',replica_version_id:r.version}];
const test=(rows=[],events=[],docs=[doc,peer,later])=>signals(doc,t,docs,requests(rows),new Map([[peer.version,events]]));
assert.deepEqual(test([file(later,t),file(peer,t),file(doc,t)],[ns(t)]),[1,0,0]);
assert.deepEqual(test([file(doc,t-1,false),file(peer,t-1)]),[2,0,1]);
assert.deepEqual(test([file(doc,t-1),file(doc,t-5,false)],[ns(t)-1n]),[2,1,2]);
assert.deepEqual(test([file(doc,doc.filed-1)],[],[doc,later]),[0,0,0]);
assert.deepEqual(test([],[ns(t)-1n],[{...peer,filed:doc.filed-56*DAY}]),[0,1,0]);
assert.deepEqual(test([],[ns(t)-1n],[{...peer,filed:doc.filed-56*DAY-1}]),[0,0,0]);
assert.deepEqual(fit(examples(data).reverse()),model);
assert.deepEqual(codes.map(code),Array.from({length:18},(_,i)=>i));
for(const x of probes.slice(0,12))assert.deepEqual(forecast(model,x),[[0]]);
for(const [c,r,a] of codes)for(let f=0;f<3;f++)for(let d=0;d<21;d++){
 const y=forecast(model,[d,f,1,c,r,a,6300,d===2?8700:10001]);
 assert.equal(y.length,d===2?7:4);
 assert.ok(y[1].every(v=>Number.isInteger(v)&&v>=0&&v<=10000));
 assert.ok(y[2].every((v,i,b)=>i===0||v<=b[i-1]));
 for(const s of [2,3,4])assert.deepEqual(forecast(model,[d,f,s,c,r,a,1234,10001])[1],[1234,1234,1234]);
}
assert.deepEqual(grade(),report);assert.equal(report.promote,false);
for(const [k,n] of [['fresh',6],['replay',19]]){
 const g=report.groups[k];
 assert.deepEqual(checks({...g,delay:null},n),['coverage']);
 assert.ok(checks(g,n).includes('delay.restart89'));
 assert.equal(g.support.unchanged+g.waiting.n,n*21);
}
console.log('Verified time boundaries, all signal combinations, preservation after first arrival and incomplete evidence.');
