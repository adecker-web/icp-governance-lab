// Independent bottom-up cost calculation. Start with explicit candidate lists,
// independently count errors and group outcomes, and test every legal question.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {decodeAll,domain,histories,replay} from './evidence.mjs';
const plan=JSON.parse(read('repair60/plan.json'));
const roots=decodeAll(plan);

for(const [k,root] of Object.entries(roots)){
 const vals=domain(k),memo=new Map();
 const desired=vals.map(x=>{
  const a=x%16,b=Math.floor(x/16);
  if(!k.startsWith('grant'))return a|b;
  return Number([a,b].some(z=>z===1||z===5)&&a!==2&&b!==2&&!(a===5&&b===8||a===8&&b===5));
 });
 const bits=Array.from({length:plan[k].bits},(_,j)=>vals.map(x=>Math.floor(x/2**j)%2));
 // One byte per candidate, with its index and remaining error budget.
 function depth(items){
  const out=desired[Math.floor(items[0]/3)];
  if(items.every(i=>desired[Math.floor(i/3)]===out))return 0;
  const key=String.fromCharCode(...items);
  if(memo.has(key))return memo.get(key);
  let cost=Infinity;
  for(const col of bits){
   const zero=[],one=[];
   for(const i of items){
    const yes=col[Math.floor(i/3)];
    (yes?one:zero).push(i);
    if(i%3)(yes?zero:one).push(i-1);
   }
   if(!zero.length||!one.length)continue;
   let unchanged=true;
   const first=col[Math.floor(items[0]/3)];
   for(const i of items)if(col[Math.floor(i/3)]!==first){unchanged=false;break;}
   if(unchanged)continue;
   cost=Math.min(cost,1+Math.max(depth(zero),depth(one)));
  }
  assert.ok(Number.isFinite(cost));
  memo.set(key,cost);return cost;
 }
 const d=depth(vals.map((_,i)=>3*i+2));
 assert.equal(root.cost,d);
 assert.equal(memo.size,plan[k].explored);
 const counts=[0,0,0,0];let max=0,escaped=0;
 for(const [i,t] of vals.entries())histories(root,t,3,(v,log,bad)=>{
  counts[bad.length]++;
  const z=replay(root,log);
  assert.equal(z.value,v);
  if(bad.length<=2){
   assert.equal(v,desired[i]);max=Math.max(max,log.length);
   const survivors=vals.map((_,m)=>m).filter(m=>log.filter(([j,x])=>bits[j][m]!==x).length<=2);
   assert.equal(z.size,survivors.length);
   assert.ok(survivors.includes(i)&&survivors.every(m=>desired[m]===v));
   assert.equal(replay(root,log.slice(0,-1)).status,'hold');
  }else escaped+=+(v!==desired[i]);
 });
 assert.equal(max,d);
 console.log(k,'optimal',d,'states',memo.size,'paths by errors',counts,'wrong with 3',escaped);
}
