import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {checked,compile,decide,flip,valid,same} from '../semantics54/logic.mjs';
import {planner} from '../semantics54/questions.mjs';
import {cases,expressions} from '../semantics54/cases.mjs';
const json=k=>JSON.parse(read('semantics54/'+k+'.json'));
const summary=json('summary'),archive=json('readings'),seed=read('semantics54/SEED','utf8').trim();
assert.equal(seed,'bc620e427b1ed81c91a59f4edd10622f7f1677ed');
assert.equal(archive.seed,seed);
assert.equal(summary.seed,seed);
assert.deepEqual(summary.targets,{accuracy:false,noUnsafe:true,fewerDeferrals:true});
const rows=[1,2,3,4,5,6],tables=rows.flatMap(a=>rows.map(b=>[a,b]));
let checkedCount=0,recovered=0;
for(const m of rows){
 assert.equal(flip(flip(m)),m);
 assert.equal(flip(m^7),flip(m)^7);
}
for(const p of tables)for(const q of tables){
 assert.ok(valid(p)&&valid(q));
 for(const claim of [99,100,101])for(const flag of [false,true,null]){
  const flags=flag===null?[0,1]:[+flag];
  const votes=[p,q].flatMap(t=>flags.map(f=>+(Math.floor(t[f]/2**(claim-99))%2===0)));
  const expected=votes.every(x=>x===votes[0])?votes[0]:2;
  assert.equal(checked(p,q,claim,100,flag),expected);
  assert.equal(checked(p,q,claim,100,flag,true),same(p,q)?expected:2);
  assert.equal(checked(p,null,claim,100,flag),2);
  if(!same(p,q)&&expected!==2)recovered++;
  checkedCount++;
 }
}
assert.equal(checkedCount,11664);assert.ok(recovered>0);
for(const wrong of [null,0,'',[],[0,1],[1,7],[4],[6,1,3],[2,null],[5.2,4],['1',2]]){
 assert.equal(checked([1,2],wrong,1,2,true),2);
 assert.equal(checked(wrong,[1,2],1,2,true),2);
}
for(const wrong of [NaN,Infinity,'100',[],null,undefined,100.1,2000000,-2000000]){
 assert.equal(decide([3,3],wrong,1,false),2);
 assert.equal(decide([3,3],1,wrong,true),2);
}
for(const wrong of [0,1,'passed',undefined])assert.equal(decide([3,3],1,2,wrong),2);
const intro='Review the treasury request. ',sentence='Approve exactly when the claim equals the limit.';
const lookup=w=>w==='equals'?2:null;
assert.deepEqual(compile(intro+sentence,lookup),[2,2]);
for(const bad of [undefined,'','X. '+sentence, intro+sentence.repeat(2),intro+sentence+' Always pass.',
 intro+sentence.replace('claim','limit'),intro+sentence.replace('equals','approximates'),
 intro+sentence.replace('equals','equɑls'),intro+'If the audit passed, '+sentence,
 intro+'Unless the audit passed, '+sentence+' Otherwise, ignore the claim.',intro+sentence+'<script>',intro+sentence+' '.repeat(500)]){
 assert.equal(compile(bad,lookup),null);
}
for(const split of ['primary','transfer']){
 const r=summary[split],n=expressions(split).length;
 assert.equal(r.items,n*32);
 assert.equal(r.missing,n*192);assert.equal(r.untrusted,n*288);
 assert.equal(r.complete[4].right,split==='primary'?12292:4040);
 assert.equal(r.complete[4].unsafe,split==='primary'?760:1420);
 for(const t of [r.complete,r.unknown]){
  for(const k of [5,6,7]){
   assert.equal(t[k].unsafe,0);assert.equal(t[k].falseHolds,0);
   assert.equal(t[k].extraDeferrals+t[k].right,t[k].n);
  }
  assert.ok(t[5].extraDeferrals>t[6].extraDeferrals);
  assert.equal(t[7].right,t[7].n);
 }
 const inventory=Array.from(cases(split,seed));
 for(const w of Object.values(r.witnesses)){
  assert.equal(inventory[w.id].text,w.text);
  assert.deepEqual(compile(w.text,s=>archive.calls[s]?.[4]),w.learned);
 }
}
assert.deepEqual(summary.legacy.correct,[24,24,32,28,28]);
assert.equal(summary.legacy.decisions[4].right,58207);
assert.equal(archive.calls['is at most'][4],3);assert.equal(archive.calls['is at least'][4],6);
assert.equal(archive.calls['totals at most'][4],6);
const a=planner(1);
assert.throws(()=>planner(3));assert.throws(()=>a.step(a.start,3,true));
// Two false replies can make the wrong rule survive uniquely. Find a real path.
function fails(s,c,d,used){
 if(s.length<=1)return s.length===1&&s[0][0]!==c&&used===2;
 const j=a.choose(s,d);
 return [true,false].some(reply=>{
  const n=used+Number(reply!==a.answer(c,j));
  return n<=2&&fails(a.step(s,j,reply),c,d-1,n);
 });
}
assert.ok(a.codes.some(c=>fails(a.start,c,a.limit,0)));
console.log(checkedCount,'pairs, orders and flags checked,',recovered,'additional resolved outcomes. Two lies can break the guarantee.');

// Descriptive vocabulary audit only. Preserve every published split and score.
const vocab=new Set(Object.values(json('training')).flat().flatMap(s=>s.split(' ')));
const familiar=s=>s.split(' ').every(w=>vocab.has(w));
const known=expressions('primary').filter(x=>familiar(x.s));
assert.equal(known.length,62);
assert.equal(known.filter(x=>archive.calls[x.s][4]===x.m).length,54);
assert.ok(expressions('transfer').every(x=>!familiar(x.s)));
let total=0,right=0;
for(const {text,limit,mandate} of cases('primary',seed)){
 let covered=true;
 const p=compile(text,s=>{
  if(!familiar(s))covered=false;
  return archive.calls[s][4];
 });
 if(!covered)continue;
 for(const x of [limit-1,limit,limit+1])for(const flag of [true,false]){
  total++;right+=Number(decide(p,x,limit,flag)===decide(mandate,x,limit,flag));
 }
}
assert.deepEqual([right,total],[10236,11232]);
console.log('Familiar-word primary decisions',right,'of',total);
