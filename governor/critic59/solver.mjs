// Compute every question attaining the minimax depth at reachable optimal states.
// Bit masks store explanations with zero errors so far and exactly one error.
import {writeFileSync as write,readFileSync as read,existsSync as exists} from 'node:fs';
import assert from 'node:assert/strict';
import {authorizes} from '../scope57/logic.mjs';
import {domain} from './evidence.mjs';

function solve(n){
 const states=domain(n),channels=4*n;
 const mask=test=>states.reduce((v,t,i)=>v+(+test(t)<<i),0);
 const all=mask(()=>true),pass=mask(t=>authorizes((t&15)|(t>>4)));
 const columns=Array.from({length:channels},(_,i)=>mask(t=>t>>i&1));
 const memo=new Map();
 const key=(a,b)=>a*33554432+b;
 const child=(a,b,m)=>[a&m,(b&m)|(a&~m)];
 function depth(a,b){
  const live=a|b;
  if(!(live&pass)||!(live&~pass))return 0;
  const k=key(a,b);
  if(memo.has(k))return memo.get(k)[2];
  let best=100,picks=0;
  for(const [j,m] of columns.entries()){
   if(!(live&m)||!(live&~m))continue;
   const d=1+Math.max(depth(...child(a,b,m)),depth(...child(a,b,~m)));
   if(d<best){best=d;picks=0;}
   if(d===best)picks|=1<<j;
  }
  assert.ok(picks&&best<100);
  memo.set(k,[a,b,best,picks]);
  return best;
 }
 const limit=depth(all,0),keep=new Map();
 function visit(a,b){
  const k=key(a,b),row=memo.get(k);
  if(!row||keep.has(k))return;
  keep.set(k,row);
  for(const [j,m] of columns.entries())if(row[3]>>j&1){
   visit(...child(a,b,m));visit(...child(a,b,~m));
  }
 }
 visit(all,0);
 return {limit,examined:memo.size,states,policy:[...keep.values()]};
}
const result=[solve(1),solve(2)];
const data=JSON.stringify(result)+'\n';
const file='critic59/plan.json';
if(exists(file))assert.equal(data,read(file,'utf8'));
write('build/59/plan.json',data);
for(const v of result)console.log(v.states.length,'worlds, worst case',v.limit,'of',v.examined,'unresolved states, retained',v.policy.length);
