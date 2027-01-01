// Post-score diagnostic. Does moving only part of the way toward the new
// probabilities repair the rejected periods? Do not round the interpolants.
import assert from 'node:assert/strict';
import report from './report.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {save} from './io.mjs';
const weights=60;
const vec=(r,t,i)=>[t.next[i]-10000*t.tomorrow,t.by[i]-t.next[i]-10000*(r.y-t.tomorrow),10000*r.y-t.by[i]];
export function polynomial(rows){
 let constant=0,linear=0,square=0,identical=true;
 for(const r of rows){
  const scale=weights/r.tests.length;assert.ok(Number.isInteger(scale));
  for(const t of r.tests){
   const [base,time,rollout,full]=[0,1,2,3].map(i=>vec(r,t,i));
   for(let j=0;j<3;j++){
    const b=base[j],d=full[j]-b;
    identical&&=b===rollout[j]&&time[j]===full[j];
    constant+=scale*b*b;linear+=scale*2*b*d;square+=scale*d*d;
   }
  }
 }
 const denominator=rows.length*weights*10000**2;
 assert.ok([constant,linear,square,denominator].every(Number.isSafeInteger));
 return {ids:rows.map(r=>r.id),constant,linear,square,denominator,identical};
}
export const loss=(p,x)=>(p.constant+p.linear*x+p.square*x*x)/p.denominator;
if(import.meta.main){
 const all=polynomial(report.rows),sep=polynomial(report.rows.filter(r=>data.fresh.some(v=>v.id===r.id)));
 const families=report.families.map(f=>polynomial(report.rows.filter(r=>f.ids.includes(r.id))));
 const group=families.find(v=>v.identical);
 assert.ok(group&&sep.identical&&sep.linear>0&&group.linear>0&&group.square>0);
 for(const [a,g] of [[all,report.all],[sep,report.groups.fresh]]){
  for(const [i,x] of [[0,0],[3,1]])assert.ok(Math.abs(loss(a,x)-g.scores[i].joint)<1e-13);
 }
 const other=report.families.find(f=>!f.ids.includes(group.ids[0]));
 assert.ok(Math.abs(loss(group,1)-other.joint)<1e-13);
 save('blend',{all,sep,group});
 for(const p of [all,sep,group])console.log(p,loss(p,0.5));
}
