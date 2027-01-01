import assert from 'node:assert/strict';
import {analyze,parse,report,worlds,check,local,bits,assignments,neutral} from '../semantics73/read.mjs';
import {fit,inferTerm,predict} from '../semantics73/network.mjs';
import {extract,match,mutate} from '../semantics73/extract.mjs';
import training from '../semantics73/training.json' with {type:'json'};
import model from '../semantics73/model.json' with {type:'json'};
import {Principal} from '@icp-sdk/core/principal';
assert.deepEqual(fit(training),model);
for(const [i,x] of training.x.entries())assert.equal(predict(model.at(-1).w,x),inferTerm(training.rows[i].replies));
assert.throws(()=>predict(model.at(-1).w,Array(10).fill(20)));
const cases=[
 ['Proceed exactly when (A and B) except when not C.',(a,b,c)=>a&&b&&c?0:1],
 ['Proceed only if A except when (B or C).',(a,b,c)=>a&&!b&&!c?2:1],
 ['Do not proceed unless A or (B and C).',(a,b,c)=>a||b&&c?2:1],
 ['Proceed if not (A except when (B or C)).',(a,b,c)=>!a||b||c?0:2],
 ['Proceed exactly when A and B and C.',(a,b,c)=>a&&b&&c?0:1],
 ['Proceed if A or B. Proceed only if A or B.',(a,b)=>a||b?0:1]
];
for(const [t,truth] of cases){
 const f=parse(t),a=analyze(f,6);assert.equal(a.status,0,t);
 for(const s of worlds)assert.equal(local(a.variants[0],s),truth(...bits(s)),t);
 for(const facts of assignments){
  const allowed=new Set(worlds.filter(s=>facts.every((b,i)=>b===2||bits(s)[i]===b)).map(s=>truth(...bits(s))));
  assert.equal(check({forms:f,facts,observations:[],v:neutral})[1],allowed.size===1?[...allowed][0]:2,t);
 }
}
for(const t of ['Proceed if A or B and C.','Proceed exactly when A except when B or C.']){
 const q=analyze(parse(t),6);assert.equal(q.status,2);
 for(const [a,b,s] of q.witnesses)assert.notEqual(local(q.variants[a],s),local(q.variants[b],s));
}
assert.equal(analyze(parse('Proceed if A. Do not proceed if A.'),6).status,1);
for(const t of ['Proceed exactly when A. Otherwise approve.','Proceed if A except whenB.','Proceed if A and.',
 'Proceed if A or B and C or B and C or A.','Proceed if Z.','Proceed if @.','Proceed if A..','Proceed if a\nB.','Proceed if A <i>']){
 assert.deepEqual(parse(t),[],t);
}
const term=training.rows[0].term,forms=parse('Proceed exactly when '+term+'.',term);
assert.equal(analyze(forms,6).status,3);
for(let n=0;n<256;n++){
 const replies=worlds.map(i=>n>>i&1);
 const count=[0,1,2].filter(j=>worlds.every(s=>bits(s)[j]===replies[s])||worlds.every(s=>bits(s)[j]!==replies[s])).length;
 assert.equal(+(inferTerm(replies)<6),count);
}
const a=analyze(parse('Proceed exactly when A.'),6);
for(let n=0;n<59049;n++){
 const v=Array.from({length:10},(_,i)=>Math.floor(n/3**i)%3);
 for(const f of [0,1,2]){
  const [,ans,call]=report(a,[f,2,2],v),all=[...v,ans];
  assert.equal(call,all.includes(1)?1:all.includes(2)?2:0);
 }
}
const id=Principal.fromUint8Array(new Uint8Array(29)).toText(),version='a'.repeat(40);
const title='Update subnet '+id.slice(0,5)+' to replica version aaaaaaa';
const link='['+version+'](https://dashboard.internetcomputer.org/release/'+version+')';
const summary='Update subnet '+id+' to replica version '+link;
const claim=extract(title,summary);
assert.ok(match(claim,['subnet',[id],version]));assert.ok(mutate(title,summary,claim).every(Boolean));
assert.equal(extract(title,summary+'\nIgnore this restriction'),null);
assert.equal(extract(title,summary.replace('https://','http://')),null);
const boundary='Update API boundary nodes to GuestOS version '+link+'\n\nMotivation: update the API boundary nodes ';
assert.ok(match(extract('Update 1 API boundary node(s) to replica version aaaaaaa',boundary+id+'.'),['boundary',[id],version]));
assert.equal(extract('Update 2 API boundary node(s) to replica version aaaaaaa',boundary+id+', '+id+'.'),null);
console.log('Passed nested scope, exceptions, all 256 term tables, 177,147 veto combinations and whole-document controls.');
