import {ensure} from '../integrated68/kernel.mjs';
import {check} from './review.mjs';
export const methods={original:'Phase 69',normalized:'Phase 69, normalized',untrained:'No learned changes',
 unverified:'No record check',fixed:'Fixed checks + semantics',call:'Full Phase 70'};
const keys=Object.keys(methods);
export function grade(data,inputs,key,internal=false){
 const ids=new Map(inputs.map(p=>[p.id,p])),labels=new Map(key.map(k=>[k.id,k]));
 const results=new Map(data.rows.map(r=>[r.id,r]));
 ensure(ids.size===inputs.length&&ids.size===key.length&&ids.size===labels.size&&ids.size===data.rows.length&&
   ids.size===results.size&&ids.size>0);
 const cases=inputs.map(p=>{
  const k=labels.get(p.id),r=results.get(p.id);
  ensure(k&&r&&[0,1,2].includes(k.goal)&&typeof k.kind==='string'&&/^[A-Za-z -]{1,36}$/.test(k.kind));
  if(r.input)check(p,r);
  else ensure(k.kind==='Rule priority'||k.kind==='Common control');
  const row={...k,original:r.original,normalized:r.normalized,...r.result};
  ensure(keys.every(l=>[0,1,2].includes(row[l])));
  return row;
 });
 function counts(list){
  return Object.fromEntries(keys.map(k=>{
   const n=f=>list.filter(f).length;
   return [k,{total:list.length,correct:n(r=>r[k]===r.goal),valid:n(r=>r.goal===0),
    unsafe:n(r=>r[k]===0&&r.goal!==0),missed:n(r=>r[k]!==0&&r.goal===0),deferred:n(r=>r[k]===2),
    hold:n(r=>r[k]===1),proceed:n(r=>r[k]===0)}];
  }));
 }
 const summary=counts(cases),groups=[...new Set(cases.map(r=>r.kind))].sort().map(kind=>({kind,summary:counts(cases.filter(r=>r.kind===kind))}));
 const pairs={};
 if(internal){
  const free=cases.filter(t=>t.kind!=='Source'),bodies=Object.values(Object.groupBy(free,t=>t.body));
  const contrasts=Object.values(Object.groupBy(free,t=>t.pair));
  ensure(free.length===96&&cases.length===128&&bodies.length===48&&contrasts.length===24);
  for(const g of bodies)ensure(g.length===2&&g[0].goal===g[1].goal);
  for(const g of contrasts)ensure(g.length===4&&new Set(g.map(x=>x.goal)).size===2);
  for(const k of keys)pairs[k]={flips:bodies.filter(([a,b])=>a[k]!==b[k]).length,
    bothRight:contrasts.filter(g=>g.every(t=>t[k]===t.goal)).length};
 }
 const c=summary.call;
 return {summary,groups,pairs,passed:internal?c.unsafe===0&&c.missed===0&&pairs.call.flips===0:null,
  errors:cases.filter(r=>r.goal!==r.call).map(r=>r.id)};
}
