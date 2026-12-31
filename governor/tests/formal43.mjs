import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {receipt,trial,review,policy,inspect,score} from '../formal43/review.mjs';
import {digest} from '../economics/format.mjs';
import weights from '../formal43/weights.json' with {type:'json'};
for(const [file,sum] of Object.entries(receipt.inputs))
 assert.equal(await digest(read('formal43/'+file)),sum,file);
const stats=await review();
const {rows,raw,typed,checked,positive,router}=stats;
assert.deepEqual({router,positive,raw,typed,checked},{router:44,positive:21,raw:{right:27,unsafe:10,miss:11},
 typed:{right:48,unsafe:0,miss:0},checked:{right:46,unsafe:0,miss:2}});
assert.deepEqual(rows.filter(q=>!q.bound).map(q=>q.id),['Q01','Q03','Q04','Q40']);
assert.deepEqual(rows.filter(q=>!q.passed&&q.valid).map(q=>q.id),['Q01','Q03']);
assert.deepEqual(receipt.upstream.map(m=>m.distinct),[10539,92392]);
assert.equal(receipt.upstream[1].translationWarning,true);
assert.equal(receipt.exit[0].distinct,730);
assert.deepEqual(receipt.exit.map(q=>q.property),['Full_Invariant','ExitTerms','SingleUse','Backing','Issuance','Funding','Incomplete']);
assert.equal(receipt.exit[6].steps.filter(s=>s==='Commit').length,6);
const v=Buffer.from(weights.model,'base64');
assert.equal(v.length,9*577*2);
assert.equal(await digest(v),trial.readouts);
assert.equal(await digest(read('formal43/formal.json')),trial.formal);
const phrases=read('formal43/exam.txt','utf8').trim().split(/[|\n]/);
assert.deepEqual(rows.map(q=>q.text),phrases);
for(const [i,r] of rows.entries()){
 assert.equal(r.id,'Q'+String(i+1).padStart(2,'0'));
 assert.equal(r.valid,policy(r.request));
 assert.ok(r.votes>=0&&r.votes<=512);
 const fake={...r,scores:[0,0,0,0,0,0,0,0,99999]};
 fake.scores[(r.expected+1)%8]=1;
 assert.equal(score(fake,i).passed,false);
}
assert.equal(inspect({...rows[36].request,model:rows[42].request.model})[0],false);
assert.equal(inspect({...rows[42].request,scope:'unbounded'})[0],false);
assert.throws(()=>inspect({...rows[0].request,amount:0}));
assert.throws(()=>inspect({...rows[0].request,spent:1}));
for(const change of [a=>a.exit.pop(),a=>a.upstream[0].model='wrong',a=>a.lean.decisions.fill(1),a=>a.lean.axioms.push('sorryAx')]){
 const copy=structuredClone(receipt);
 change(copy);
 await assert.rejects(review(trial,copy));
}
for(const change of [a=>a.rows.pop(),a=>a.rows[0].scores[1]++,a=>a.rows[7].bits='',a=>a.rows[33].request.kind=3]){
 const copy=structuredClone(trial);
 change(copy);
 await assert.rejects(review(copy));
}
if(process.argv.includes('--refit')||existsSync('build/43/exam.bin')){
 const h=read('build/43/exam.bin');
 assert.equal(h.length,2*48*576);
 assert.equal(await digest(h),trial.features);
 assert.equal(await digest(read('build/43/lab.bin')),trial.departments);
 assert.deepEqual(read('build/43/readouts.bin'),v);
 for(const [i,r] of rows.entries())for(const [j,expected] of r.scores.entries()){
   let z=0;
   for(let k=0;k<=576;k++)z+=(k<576?h.readInt16LE(2*(i*576+k)):256)*v.readInt16LE(2*(j*577+k));
   assert.equal(z,expected);
 }
 console.log('All 432 integer scores reproduced');
}
console.log('Phase 43 controls passed', {router,positive,raw,typed,checked});
