import {forecast as original} from '../experts90/model.mjs';
import frozen from '../experts90/model.json' with {type:'json'};
export {query} from '../experts90/model.mjs';
export const names=['phase88','stat89','phase89','age','depth','pace','phase90','fallback','unguarded','guarded'];
export const expert=['Phase 89','Release age','Total arrivals','Recent pace'];
export const reasons=['Stable advantage','Same expert','Too few examples','Too few winning periods','Depends on one period'];
export const key=(s,p)=>2*s+Number(Math.max(...p)-Math.min(...p)>=1000);
const blend=(a,b)=>Math.floor((a+b)/2);
const error=(a,y)=>(a-10000*y)**2;
const loss=rows=>[4,5,6,7].map(j=>rows.reduce((n,r)=>n+error(r[j],r[3]),0));
const best=v=>v.indexOf(Math.min(...v));
export function group(rows,fallback){
 const local=best(loss(rows));
 const distinct=r=>new Set(r.map(v=>v[1])).size;
 const pos=rows.filter(x=>x[3]===1),neg=rows.filter(x=>x[3]===0);
 const folds=Array.from({length:7},()=>[0,0,0]);
 for(const [k,,,y,...p] of rows){
  const v=folds[k],a=p[fallback];
  v[0]++;v[1]+=error(a,y);v[2]+=error(blend(a,p[local]),y);
 }
 const occupied=folds.filter(v=>v[0]),wins=occupied.filter(([,a,b])=>a>b).length;
 const sum=i=>folds.reduce((n,v)=>n+v[i],0);
 const a=sum(1),b=sum(2);
 const reason=local===fallback?1:
  distinct(rows)<8||occupied.length<4||distinct(pos)<3||distinct(neg)<3?2:
  wins*2<=occupied.length?3:occupied.some(([,l,r])=>a-l<=b-r)?4:0;
 return [local,reason,rows.length,pos.length,distinct(rows),distinct(pos),distinct(neg),occupied.length,wins,a,b,...folds.flat()];
}
export function fit(rows){
 const totals=loss(rows),fallback=best(totals);
 const groups=Array.from({length:10},()=>[]);
 for(const r of rows)groups[key(r[2],r.slice(4))].push(r);
 return [[fallback,...totals],...groups.map(g=>group(g,fallback))];
}
export function sensitivity(row){
 const [,,n,,,,,,,a,b]=row,values=[];
 for(let j=11;j<row.length;j+=3){
  const [count,left,right]=row.slice(j,j+3);
  if(count&&count<n)values.push(((a-left)-(b-right))/((n-count)*1e8));
 }
 return values.length?[Math.min(...values),Math.max(...values)]:null;
}
export function choose(m,s,p){
 if(!Number.isInteger(s)||s<0||s>4||!Array.isArray(p)||p.length!==4||
    p.some(v=>!Number.isInteger(v)||v<0||v>10000))return [[0]];
 const k=key(s,p),a=m[0][0],[b,reason]=m[k+1];
 const v=blend(p[a],p[b]);
 return [[1,s,k,a,b,reason],[p[a],v,reason?p[a]:v]];
}
export function forecast(m,x){
 const a=original(frozen,x);
 if(!a[0][0])return [[0]];
 const [meta,prob]=choose(m,x[4],a[2]);
 return [meta,a[2],[a[3][2],...prob]];
}
export const serial=(tag,m)=>'SSGI91 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
