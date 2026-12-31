// Exploratory, exact eight-report recovery. No fitted parameters.
// Never infer that the assumed fault budget holds from a small residual.
import extra from './extension.json' with {type:'json'};
import {X,det,dot,within} from './rules.mjs';
export const extended=[...X,...extra];
const omit=(a,i)=>a.filter((_,j)=>i!==j);
const indices=extended.map((_,i)=>i);
const minors=[];
for(const i of indices)for(const j of indices)if(j>i)
 for(const k of indices)if(k>j)for(const l of indices)if(l>k){
  const positions=[i,j,k,l],rows=positions.map(p=>extended[p]),d=det(rows);
  if(!d)throw Error('Dependent probes');
  const adj=rows.map((_,r)=>rows.map((_,s)=>(1-2*((r+s)%2))*det(omit(rows,s).map(row=>omit(row,r)))));
  minors.push({positions,d,adj});
 }
if(minors.length!==70)throw Error('Wrong extension');
export function recover8(y){
 if(!Array.isArray(y)||y.length!==8||
    !Array.from(y).every(n=>Number.isInteger(n)&&Math.abs(n)<=99999))return null;
 // Each set of four trusted rows determines at most one answer. Six
 // consistent readings suffice for uniqueness, so the first fit is final.
 for(const {positions,d,adj} of minors){
  const v=positions.map(i=>y[i]);
  const c=[];
  for(const row of adj){
   const a=dot(row,v)/d;
   if(!Number.isInteger(a)||Math.abs(a)>4)break;
   c.push(a||0);
  }
  if(!within(c))continue;
  const changed=indices.filter(i=>dot(extended[i],c)!==y[i]);
  if(changed.length<=2)return {formula:c,changed};
 }
 return null;
}
