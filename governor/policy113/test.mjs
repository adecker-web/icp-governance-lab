import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {fit,review,extract,decide,argmax,scores} from './model.mjs';
const data=n=>JSON.parse(read('policy113/'+n+'.json'));
const v=data('vectors'),M=fit(v.train),held=data('held'),rows=data('lock').rows;
let confusion=Array.from({length:6},()=>Array(6).fill(0)),hits=0,lexical=0;
const labels=read('policy113/holdout.txt','utf8').split('\n').filter(t=>t&&!t.startsWith('#'));
const training=read('policy113/lessons.txt','utf8').split('\n').filter(t=>t&&!t.startsWith('#'));
assert.equal(training.length,60);assert.equal(held.length,24);
assert.equal(new Set([...training,...labels]).size,84);
assert.equal(new Set([...v.train,...held].map(x=>x.join(','))).size,84);
held.forEach((x,i)=>{
 const want=Math.floor(i/4),a=argmax(scores(M,x));
 ++confusion[want][a];hits+=+(a===want);
 // A simple term matcher abstains on multiple axes.
 const tags=extract([labels[i]]).matrix[0];
 lexical+=+(tags.filter(Boolean).length===1&&tags[want]);
});
const probe=data('challenge').map(({want,x,clauses,edit},i)=>{
 const obs=review(M,x,extract(clauses))[0];
 if(want!==obs)console.log('Mismatch',i,edit,want,obs);
 return {want,obs,edit};
});
assert.equal(probe.length,23);
const results={held:hits,of:held.length,lexical,confusion,probe};
for(const {key,clauses} of data('masked').reverse()){
 const {x}=v.cases.find(p=>p.key===key),t=extract(clauses);
 const fixed=rows.find(r=>r.key===key);
 assert.deepEqual(fixed,{key,...t,result:review(M,x,t)});
 const flipped={x:[...x].reverse(),matrix:[...t.matrix].reverse(),flags:t.flags};
 assert.deepEqual(review(M,flipped.x,flipped).slice(0,14),fixed.result.slice(0,14));
 assert.equal(review(M.map(()=>M[0]),x,t)[0],0);
}
assert.throws(()=>extract([]));assert.throws(()=>fit(v.train.slice(1)));
assert.throws(()=>review(M,[],{matrix:[]}));
assert.throws(()=>scores(M,[0]));assert.throws(()=>scores(M,Array(144).fill(-1)));
for(let k=0;k<1024;k++){
 const f=Array.from({length:10},(_,i)=>(k>>i)&1);
 const all=Array(6).fill(1),none=all.map(()=>0);
 for(const cov of [all,none]){
  const [call]=decide(f,cov,all);
  const [silent]=decide(f,cov,none);
  assert.ok([0,3].includes(silent));
  if(f[0])assert.equal(call,3);
  if(call===1)assert.ok(!f[1]&&f[2]&&f[3]&&f[4]&&!f[5]&&f[9]&&cov[0]&&cov[4]&&cov[5]);
  if(call===2)assert.ok(!f[1]&&!f[2]&&f[5]&&f[6]&&f[7]&&f[8]&&f[9]&&cov[1]&&cov[3]&&cov[4]&&cov[5]);
 }
}
write('build/113/evaluation.json',JSON.stringify(results)+'\n');
console.log('Reader',hits,'of',held.length,'terms alone',lexical,'probes',probe.filter(p=>p.obs===p.want).length,'of',probe.length);
console.log(confusion);
