import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {plan,elicit,validate,laws,flat} from '../active55/planner.mjs';
import {blank,choose,decode,matrix,update,lookup} from '../active55/learn.mjs';
import {simulator} from '../active55/authority.mjs';
const get=x=>JSON.parse(read('active55/'+x+'.json'));
const s=get('summary'),t=get('training');
const pool=matrix(get('pool-votes').calls);
assert.equal(s.seed,t.seed);
assert.deepEqual(s.training.cost.queries,114);
const model=blank();
for(const r of t.records){
 const pick=choose(model,pool);
 assert.deepEqual(pick,{i:r.i,m:r.m,gap:r.gap,prior:r.prior});
 const label=validate(r.log);
 assert.equal(label,r.result);
 update(model,pool,pick.i,label,r.log.length);
 assert.ok(model.weights.every(v=>v.reduce((a,b)=>a+b,0)===0));
}
assert.deepEqual(model,decode(Buffer.from(get('receipt').checkpoint,'base64')));
assert.throws(()=>update(model,pool,model.index[0],1,4));
assert.throws(()=>update(blank(),pool,0,null,6));
assert.throws(()=>plan([0,0,0,0,0,0]));
assert.throws(()=>decode(new Uint8Array(2015)));
assert.throws(()=>simulator(get('pool'))('invented',0));
for(const r of [null,[],[1],[[0,1]],[[3,1]],[[1,2]],[[0,true]],Array(7).fill([1,0]),[[1,1],[1,1],[1,0],[1,0]]])
 assert.equal(validate(r),null);
const distinct=new Set([flat,...t.records.map(r=>r.prior),...['related','distant'].flatMap(k=>s[k].rows.map(r=>r.prior))].map(JSON.stringify));
let tried=0,broken=0;
for(const id of distinct){
 const weights=JSON.parse(id),{tree,cost}=plan(weights);
 let sum=0;
 for(const m of laws){
  const bit=j=>(m>>j)&1;
  for(let flip=0;flip<=6;flip++){
   const {log,result}=elicit(tree,(j,n)=>bit(j)^+(flip===n));
   assert.equal(result,m);assert.ok(log.length<=6);tried++;
   assert.equal(validate(log.slice(0,-1)),null);
   // At each possible interruption the missing reply prevents certification.
   for(let k=1;k<=log.length;k++){
    const stopped=elicit(tree,(j,n)=>n===k?null:bit(j)^+(flip===n));
    assert.equal(stopped.result,null);
   }
   sum+=weights[m-1]*log.length;
  }
  for(let i=1;i<=6;i++)for(let k=i+1;k<=6;k++){
   const r=elicit(tree,(j,n)=>bit(j)^+(n===i||n===k));
   if(r.result&&r.result!==m)broken++;
  }
 }
 assert.equal(sum,cost);
}
assert.ok(broken>0);
assert.equal(plan(flat).cost,214);
const held=get('held-votes').calls;
for(const [k,n,right] of [['related',72,184],['distant',36,65]]){
 const r=s[k],e=r.evidence;
 assert.equal(r.rows.length,n);
 assert.equal(r.current.right,right);
 assert.equal(r.random.length,32);
 assert.equal(e.guarded.right,n);assert.equal(e.guarded.defer,2*n);
 assert.equal(e.guarded.holds+e.guarded.unsafe,0);
 assert.equal(e.records.length,n/3);
 assert.ok(e.mixed.unsafe>0);
 for(const row of r.rows){
  assert.ok(!pool.phrases.includes(row.s));
  const {m,gap,prior}=lookup(model,pool,row.s,held[row.s]);
  assert.deepEqual([row.m,row.gap,row.prior],[m,gap,prior]);
 }
}
console.log('Distinct priors',distinct.size,'worlds checked',tried,'wrong certifications with two flips',broken);
