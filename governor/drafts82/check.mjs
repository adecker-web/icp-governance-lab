// Independent reconstruction of the required goal, intermediate transitions and ranking.
import assert from 'node:assert/strict';
import {decode} from './model.mjs';
import {plan} from '../adaptive81/model.mjs';
import training from '../adaptive81/training.json' with {type:'json'};
const group=[0,1,2,3].map(k=>{
 const rows=training.data.filter(r=>r[0]===k);
 return Math.floor(10000*(rows.filter(r=>r[3]).length+1)/(rows.length+2));
});
const old=(a,f)=>a[0]===f[1]&&a[1]===f[2]?a[2]:0;
const sorted=a=>[...a].sort((x,y)=>x-y);
function target(t,f){
 if(f[0]!==2)return f.slice(1);
 const set=new Set(t);
 f.slice(3,3+f[1]).forEach(n=>set.add(n));f.slice(3+f[1]).forEach(n=>set.delete(n));
 return sorted(set);
}
function assess(t,f,goal,ops,units,penalty){
 let a=t,peak=0;
 const todoAdd=new Set(f.slice(3,3+f[1]).filter(x=>!t.includes(x)));
 const todoDrop=new Set(f.slice(3+f[1]).filter(x=>t.includes(x)));
 for(const op of ops){
  assert.equal(op[0],f[0]);let load=1;
  if(f[0]===0){
   assert.deepEqual(op.slice(1,3),f.slice(1,3));
   assert.ok(op[3]<=f[3]&&op[3]>=old(a,f)&&op[3]<=10000);
   assert.notDeepEqual(op.slice(1),a);
   load=Math.max(1,op[3]-old(a,f));
   if(load>2000)return false;
   a=op.slice(1);
  }else if(f[0]===1){
   assert.deepEqual(op,f);assert.equal(ops.length,1);a=op.slice(1);
  }else{
   const [,plus,minus,...ids]=op;assert.equal(ids.length,plus+minus);
   const adds=ids.slice(0,plus),drops=ids.slice(plus);assert.equal(new Set(ids).size,ids.length);
   if(adds.some(n=>a.includes(n))||drops.some(n=>!a.includes(n))||ids.length>4)return false;
   for(const n of adds)assert.ok(todoAdd.delete(n));
   for(const n of drops)assert.ok(todoDrop.delete(n));
   load=Math.max(plus,minus);
   a=sorted(a.filter(n=>!drops.includes(n)).concat(adds));
   assert.ok(a.length>=Math.min(t.length,goal.length)&&a.length<=Math.max(t.length,goal.length));
  }
  peak=Math.max(peak,load);
 }
 assert.deepEqual(a,goal);
 if(f[0]===2)assert.equal(todoAdd.size+todoDrop.size,0);
 const cost=Math.floor((peak*10000+units-1)/units);
 return [cost,cost+(ops.length-1)*penalty];
}
export function certify(input,out){
 const d=decode(out),[meta,,f,t,[policy]]=input;
 const [[reason,guard],edit]=plan(input.slice(0,4));
 assert.equal(d.guard,meta[5]===1?1:2);assert.equal(guard,d.guard);assert.equal(reason,d.why);
 assert.deepEqual(out[1],[0,1,0,0,0]);
 if(!edit.length){assert.deepEqual(out,[[reason,guard,0,0,0,0],[0,1,0,0,0]]);return d}
 const goal=target(t,f);
 const k=f[0]===1?0:f[0]===2?3:f[3]>0&&f[3]<10000?1:2;
 const n=k===3?Math.max(goal.filter(v=>!t.includes(v)).length,t.filter(v=>!goal.includes(v)).length):
  k===0?1:Math.max(1,f[3]-old(t,f));
 assert.equal(d.risk,group[k]);assert.equal(d.cost,[1500+Math.floor(group[k]/4),500,1500,5000][policy]);assert.equal(d.work,n);
 // Reconstruct the entire candidate family from set differences and prefix lengths.
 const add=goal.filter(x=>!t.includes(x)),drop=t.filter(x=>!goal.includes(x));
 const expected=[[1,[f]]];
 const part=(i,j)=>{
  const a=add.slice(i,j),b=drop.slice(i,j);
  return [2,a.length,b.length,...a,...b];
 };
 if(k===3&&(add.length!==f[1]||drop.length!==f[2]))expected.push([2,[part(0,n)]]);
 for(let count=2;count<=Math.min(8,n);count++){
  const prefix=j=>Math.trunc(n/count)*j+Math.min(j,n%count);
  expected.push([3,Array.from({length:count},(_,j)=>k===3?part(prefix(j),prefix(j+1)):
    [0,f[1],f[2],old(t,f)+prefix(j+1)])]);
 }
 assert.deepEqual(d.drafts.slice(1).map(x=>[x.origin,x.ops]),expected);
 const seen=new Set(),valid=[];
 for(const [i,x] of d.drafts.entries()){
  if(!i)continue;
  assert.ok(x.ops.length>=1&&x.ops.length<=8);
  const key=JSON.stringify(x.ops);assert.ok(!seen.has(key));seen.add(key);
  const quality=assess(t,f,goal,x.ops,n,d.cost);
  if(!quality){
   const stale=k===3&&x.origin===1&&expected[1]?.[0]===2;
   assert.deepEqual([x.fail,x.peak,x.score],[stale?2:3,0,0]);continue
  }
  assert.equal(x.fail,0);assert.deepEqual([x.peak,x.score],quality);
  valid.push({i,score:x.score,n:x.ops.length});
 }
 const candidates=d.drafts.slice(1).filter(x=>x.origin!==2);
 assert.deepEqual(candidates.map(c=>c.ops.length),Array.from({length:Math.min(n,8)},(_,i)=>i+1));
 assert.deepEqual(d.drafts[1].ops,[f]);
 valid.sort((a,b)=>a.score-b.score||a.n-b.n||a.i-b.i);
 assert.equal(d.index,valid[0]?.i??0);return d;
}
