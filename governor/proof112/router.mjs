import assert from 'node:assert/strict';
import features from './features.json' with {type:'json'};
import {sample,docs,kinds} from './archive.mjs';
export const vectors=new Map(features.rows.map(([id,...h])=>[id,h]));
export function distances({sums,n},x){
 return sums.map(row=>row.reduce((s,v,j)=>s+(n*x[j]-v)**2,0));
}
export function rank(head,x){
 const d=distances(head,x);
 return [0,1,2].sort((a,b)=>d[a]-d[b]||a-b);
}
export function learn(){
 const pool=sample();
 assert.equal(vectors.size,306);
 assert.deepEqual([...vectors.keys()],[...pool,...docs].map(r=>r.id));
 for(const v of vectors.values())assert.ok(v.length===96&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=2048));
 const groups=kinds.map(k=>pool.filter(r=>r.kind===k).map(r=>r.id));
 const first=n=>groups.map(g=>g.slice(0,n));
 function fit(ids){
  const sums=ids.map(g=>Array.from({length:96},(_,j)=>g.reduce((s,id)=>s+vectors.get(id)[j],0)));
  return {n:ids[0].length,sums};
 }
 const seed=fit(first(8)),ordered=fit(first(20)),ids=first(8);
 const rounds=[];
 for(let i=0;i<3;i++){
  const current=fit(ids);
  for(const [k,g] of groups.entries()){
   const margin=id=>{
    const d=distances(current,vectors.get(id));
    return Math.min(...d.filter((_,i)=>i!==k))-d[k];
   };
   const hard=g.filter(id=>!ids[k].includes(id)).sort((a,b)=>margin(a)-margin(b)||a-b).slice(0,4);
   assert.equal(hard.length,4);
   ids[k].push(...hard);
  }
  rounds.push(fit(ids));
 }
 return {seed,ordered,ids,rounds,head:rounds.at(-1)};
}
