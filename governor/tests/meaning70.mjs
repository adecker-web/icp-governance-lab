import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {canonical,readLine} from '../meaning70/language.mjs';
import {input,validate} from '../meaning70/review.mjs';
import {interpret,decide,lookup,request} from '../meaning70/kernel.mjs';
import {model,fit,training} from '../meaning70/fit.mjs';
import {evaluate} from '../integrated68/kernel.mjs';
import {grade} from '../meaning70/grade.mjs';
import {verify} from '../meaning70/api.mjs';
import opening from '../meaning70/opening.json' with {type:'json'};
const get=f=>JSON.parse(read(f));
const tested=await verify(opening);
console.log('Certified on',tested);
await assert.rejects(verify({...opening,proof:opening.code}));
assert.equal(training.length,96);assert.equal(model.words.length,24);
assert.ok(model.weights.every(w=>Math.abs(w)===4));
assert.deepEqual(fit(training.slice().reverse()),model);
assert.deepEqual(fit(training.map(t=>({...t,proceed:!t.proceed}))).weights,model.weights.map(w=>-w));
assert.ok(fit(training.filter(x=>x.ban)).weights.every(w=>w===0));
const line='The court restored the license.';
const body=s=>interpret(readLine(canonical(s)));
for(const prefix of ['Memo 3. ','Ruling 0002. ',''])assert.equal(body(prefix+line),0);
for(const s of ['Order 321. '+line,'Memo 36. 74 payments were approved.','Memo 1 says '+line,'Permission 82 remains.'])assert.equal(canonical(s),s);
for(const s of ['The court has not restored the license.','The court may have restored the license.',
  'The court restored the license if paid.','The court restored the license. But the ban could apply.',
  'The license is active. The license was revoked.','The court lifted the restriction.','The court lifted the ban and an unknown condition applies.',
  'Memo 2. Memo 3. '+line,'The court did not revoke the restriction.','The judge restored the license in 2025.',
  'No injunction was reinstated.','The release is due.'])assert.equal(body(s),2,s);
for(const [s,out] of [
 ['The license was revoked.',1],['The court reinstated the injunction.',1],
 ['The grant is active. The agency has terminated the ban.',0],
 ['The court revoked the permit. Later, the court restored the permit.',0],
 ['The license was restored. The injunction was reinstated.',1],
 ['The grant stands. The court left the restriction intact.',1],
 ['The grant stands. The court left the restriction on the operation intact.',1],
 ['The resolution was set aside on reconsideration.',1],
 ['The restriction was reinstated. Then the permit was renewed.',1],
 ['The restriction was lifted. Then the permit was renewed.',0],
 ['The permit has expired.',1]
])assert.equal(body(s),out,s);
const v=Array(10).fill(0),p={id:'test',mode:'source',line};
for(const record of [undefined,null,{},[],{ref:1000,subject:70,action:1,verified:true},
 {ref:1000,subject:70,action:2},{ref:1000,subject:70,action:0},{ref:1000,subject:71,action:1}]){
 assert.equal(decide(input({...p,record},v)).call,2);
}
assert.throws(()=>validate({...p,goal:0}));
assert.throws(()=>validate({id:'t',line}));
assert.throws(()=>validate({...p,mode:'language',record:{}}));
assert.throws(()=>interpret([[0,29]]));assert.throws(()=>interpret([]));
assert.equal(lookup(request({ref:1000,subject:70,action:1})),0);
assert.equal(lookup([1007,70,1]),1);assert.equal(lookup([1008,70,1]),2);
const book=get('meaning70/register.json');
for(const r of book)assert.equal(lookup([r.ref,r.subject,r.action]),lookup([r.ref,r.subject,r.action],[{...r,changes:r.changes.toReversed()}]));
assert.equal(lookup([1000,70,1],[...book,book[0]]),2);
for(let i=0;i<3**10;i++){
 const v=Array.from({length:10},(_,k)=>Math.floor(i/3**k)%3);
 const prior=evaluate(v)[1];
 assert.equal(decide({v,events:[[0,1]],query:[]}).call,prior);
}
console.log('Negative controls, matched records, timeline order and 59,049 prior decisions checked.');
if(existsSync('meaning70/results.json')){
 const c=f=>get('meaning70/'+f+'.json');
 const pred=c('predictions'),inputs=c('inputs'),key=c('key');
 const scores=grade(pred,inputs,key,true);
 const {predictions:ph,key:kh,...report}=c('results');
 assert.deepEqual(scores,report);
 const bad=structuredClone(pred);bad.rows[0].result.call=(bad.rows[0].result.call+1)%3;
 assert.throws(()=>grade(bad,inputs,key,true));
 assert.throws(()=>grade(pred,inputs,[...key.slice(1),key[1]],true));
}
