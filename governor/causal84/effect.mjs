import {step} from '../paths80/model.mjs';
import {same} from '../adaptive81/model.mjs';
export const days=[7,30,90,180],cap=48,maxEvents=128;
export const states=['Rejoined','Depends on response','Still different','Unresolved'];
export const status=r=>r[7]?3:r[2]+r[3];
export const bits=r=>r[0]+2*r[1]+4*r[2]+8*r[3]+16*r[7];
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const ordered=a=>a.every((x,i)=>x>0&&(!i||a[i-1]<x));
const valid=(k,a)=>k===1?a.length===1&&a[0]>0:k===0?a.length===3&&a[0]>0&&a[1]>0&&a[0]!==a[1]&&a[2]<=10000:
 k===2&&a.length>=1&&a.length<=128&&ordered(a);
export function edit(k,f){
 if(f[0]!==k)return false;
 if(k!==2)return valid(k,f.slice(1));
 const [,a,b,...ids]=f;
 return ids.length===a+b&&ids.length>0&&ids.length<=64&&new Set(ids).size===ids.length&&ordered(ids.slice(0,a))&&ordered(ids.slice(a));
}
// One packet per matched write. Later changes are grouped by the first deadline
// at or after the change. An excluded or censored deadline has no output row.
export function replay(x, inspect){
 if(!Array.isArray(x)||x.length<3||x.length>maxEvents+3||x.some(a=>!Array.isArray(a)||a.length>128||!a.every(nat)))return [];
 const [meta,s,f,...events]=x,k=f[0],h=meta[0];
 if(meta.length!==1||!h||h>4||!valid(k,s)||!edit(k,f))return [];
 const target=step(s,f);
 if(!target||same(target,s))return [];
 let fact=target,local=s,exact=s,possible=[s],overflow=false,index=0;
 const out=[];
 for(let j=0;j<h;j++){
  while(index<events.length&&events[index][0]===j){
   const [, ...op]=events[index++];
   if(!edit(k,op))return [];
   const next=step(fact,op);
   if(!next||same(next,fact))return [];
   local=step(local,op)??local;
   if(same(exact,fact))exact=next;
   if(!overflow){
    const set=new Map();
    function keep(t){if(t)set.set(t.join(','),t)}
    for(const t of possible){
     if(same(t,fact))keep(next);
     else{keep(t);keep(step(t,op))}
    }
    possible=[...set.values()];
    if(possible.length>cap){overflow=true;possible=[]}
   }
   fact=next;
  }
  if(typeof inspect==="function")inspect(possible);
  const present=Number(same(fact,target));
  const some=a=>possible.some(t=>same(t,a));
  const other=a=>possible.some(t=>!same(t,a));
  out.push([present,Number(index===0),Number(!overflow&&!some(fact)),Number(overflow||other(fact)),
   Number(!same(exact,fact)),Number(!same(local,fact)),possible.length,Number(overflow),index,
   1+present-Number(overflow||some(target)),present+Number(overflow||other(target)),...fact]);
 }
 return index===events.length?out:[];
}
