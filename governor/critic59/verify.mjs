// Re-solve by bounded feasibility on explicit lists without trusting optimal depths,
// decision codes or candidate bit masks from the planner. Also certify every tie.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {verifier,simulate} from './evidence.mjs';
const plan=JSON.parse(read('critic59/plan.json')),open=verifier(plan);
function check(n){
 const outcomes=[0,1,2,5,8];
 const all=outcomes.flatMap(x=>(n===1?[0]:outcomes).map(y=>{
  const grant=[x,y].some(m=>m===1||m===5);
  const ban=x===2||y===2;
  const conflict=(x===5&&y===8)||(x===8&&y===5);
  return {code:x+y*16,yes:grant&&!ban&&!conflict,errors:0};
 }));
 const table=plan[n-1];
 assert.deepEqual(all.map(v=>v.code),table.states);
 const choices=Array.from({length:4*n},(_,j)=>j);
 const observation=(m,j)=>Math.floor(m.code/2**j)%2;
 const split=(live,j,b)=>live.flatMap(m=>observation(m,j)===b?[m]:m.errors?[]:[{...m,errors:1}]);
 const settled=live=>live.length>0&&live.every(x=>x.yes===live[0].yes);
 const useful=(live,j)=>live.some(x=>observation(x,j)!==observation(live[0],j));
 const key=live=>live.map(x=>2*x.code+x.errors).join(',');
 const cache=new Map();
 function possible(live,t){
  if(settled(live))return true;
  if(!t)return false;
  const name=t+'/'+key(live);
  if(!cache.has(name))cache.set(name,choices.some(j=>useful(live,j)&&[0,1].every(b=>possible(split(live,j,b),t-1))));
  return cache.get(name);
 }
 let d=0;
 while(d<=12&&!possible(all,d))d++;
 assert.equal(d,table.limit);
 const seen=new Set();
 const index=new Map(table.policy.map(row=>[row[0]+','+row[1],row]));
 function audit(live,max){
  if(settled(live))return;
  const k=key(live);
  if(seen.has(k))return;
  seen.add(k);
  const digits=[0,0];
  for(const a of live)digits[a.errors]+=2**table.states.indexOf(a.code);
  const [,,cost,picks]=index.get(digits.join(','));
  assert.ok(cost<=max&&cost>=1&&picks>0&&picks<2**(4*n));
  assert.equal(possible(live,cost-1),false);
  for(const j of choices){
   const children=[0,1].map(b=>split(live,j,b));
   const sufficient=useful(live,j)&&children.every(c=>possible(c,cost-1));
   assert.equal(Boolean(picks>>j&1),sufficient);
   if(sufficient)for(const branch of children)audit(branch,cost-1);
  }
 }
 audit(all,d);
 assert.equal(seen.size,table.policy.length);
 // Check each possible reading by either critic and all placements of one error.
 // Dynamic programming above covers all combinations of tie choices. Here the
 // full loop uses each model reading individually against a fixed zero reading.
 let max=0,runs=0;
 for(const {code,yes} of all)for(const guide of [[],...all.map(m=>[0,m.code])]){
  const base=simulate(open,n,code,guide);
  for(let wrong=-1;wrong<base.used;wrong++){
   const z=simulate(open,n,code,guide,wrong);
   assert.equal(z.result,yes?'grant':'block');
   assert.ok(z.used<=d);
   max=Math.max(max,z.used);runs++;
  }
 }
 assert.equal(max,d);
 console.log(n,'clause(s)',all.length,'worlds, minimum worst case',d,'replies, checked',seen.size,'policy states and',runs,'transcripts');
}
check(1);check(2);
