// Independent set and scalar oracle. Generate paths as base-n numbers, filtering repeated digits.
import assert from 'node:assert/strict';
import {explore,analyze} from './schedule.mjs';
import {synthetic,bad} from './fixtures.mjs';
import {save} from './io.mjs';
function oracle(state,row){
 if(!state.length)return [];
 if(row[0]===1)return [row[1]];
 if(row[0]===0){
  const [old,next,progress]=state,[,a,b,p]=row;
  if(a===old&&b===next)return [a,b,p];
  const active=progress===0?old:progress===10000?next:null;
  return a===active?[a,b,p]:[];
 }
 const set=new Set(state),add=row.slice(3,3+row[1]),remove=row.slice(3+row[1]);
 if(add.some(x=>set.has(x)))return [];
 for(const x of remove)if(!set.delete(x))return [];
 for(const x of add)set.add(x);
 return Array.from(set).sort((a,b)=>a-b);
}
const paths=new Map();
for(let n=1;n<=4;n++){
 const order=[];
 for(let m=0;m<=n;m++)for(let j=0;j<n**m;j++){
  const choices=Array.from({length:m},(_,k)=>1+Math.floor(j/n**k)%n);
  if(new Set(choices).size===m)order.push(choices);
 }
 assert.equal(order.length,[0,2,5,16,65][n]);paths.set(n,order);
}
function check(bundle){
 const answers=explore(bundle),byPath=new Map(answers.map(([n,...v])=>[v.slice(0,n).join(),v.slice(n)]));
 const sequences=paths.get(bundle.length-1);
 assert.equal(answers.length,sequences.length);assert.equal(answers.length,byPath.size);
 for(const path of sequences){
  let state=bundle[0];
  for(const j of path)state=oracle(state,bundle[j]);
  assert.deepEqual(byPath.get(path.join()),state);
 }
 return answers.length;
}
const alphabet=[1,2,3],subsets=Array.from({length:8},(_,i)=>alphabet.filter(x=>i&(1<<(x-1))));
const edits=[];
for(const a of subsets)for(const b of subsets)if(a.length+b.length&&!a.some(x=>b.includes(x)))edits.push([2,a.length,b.length,...a,...b]);
const totals={};
function run(name,b){
 const row=totals[name]??={bundles:0,paths:0};row.paths+=check(b);row.bundles++;
}
for(const state of subsets.slice(1))for(const a of edits)for(const b of edits)run('members',[state,a,b]);
for(const s of alphabet)for(const a of alphabet)for(const b of alphabet)for(const c of alphabet)for(const d of alphabet)run('guest',[[s],[1,a],[1,b],[1,c],[1,d]]);
const engine=[];
for(const a of alphabet)for(const b of alphabet)if(a!==b)for(const f of [0,5000,10000])engine.push([0,a,b,f]);
for(const s of engine)for(const a of engine)for(const b of engine)run('engine',[s.slice(1),a,b]);
for(const b of bad)assert.deepEqual(explore(b),[]);
const examples=synthetic.map(r=>{check(r.bundle);return analyze(r.bundle)});
assert.deepEqual(examples.map(r=>[r.full,r.legal,r.final]),[[2,2,1],[2,0,0],[2,1,1],[2,2,2],[6,2,2],[24,12,1]]);
assert.equal(examples[0].focal,2);assert.equal(examples[1].conflict,true);
save('controlled',{totals,examples});console.log(totals);
