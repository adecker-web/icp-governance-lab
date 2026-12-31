import limits from '../rollback/limits.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
import {ensure,valid} from './kernel.mjs';
// Phase 11 reference workloads. Zero for total exports means no separate old cap was found.
const profiles=[1000,50000,16,1000,2048,20000];
const labels=['globals','functions','custom sections','exported functions','total exports','export name bytes'];
export const probe=[1000,50000,16,1000,0,20000,1000,50000,16,1000,1100,20000];
export function checks(x){
 ensure(valid(x,Array(12).fill(1000000000)));
 return profiles.map((p,i)=>Number(x[i+6]>0&&x[i+6]<p&&(x[i]>=p||i===4&&x[i]===0)));
}
export function describe(x){
 return checks(x).flatMap((v,i)=>v?[{measure:labels[i],reference:profiles[i],previous:x[i],limit:x[i+6]}]:[]);
}
export function archived(input){
 const [a,b]=spec.pairs[input[1]-1],old=limits[a],next=limits[b];
 if(!old||!next)return null;
 const data=old.caps.concat(next.caps);
 return {data,warnings:describe(data)};
}
export function coverage(rows){
 const covered=rows.filter(r=>r.source);
 const alerts=covered.filter(r=>r.source.warnings.length);
 return {covered:covered.length,missing:rows.length-covered.length,flagged:alerts.length,
  hits:alerts.filter(r=>r.incident).length,falseAlarms:alerts.filter(r=>!r.incident).length,
  missed:covered.filter(r=>r.incident&&!r.source.warnings.length).length};
}
