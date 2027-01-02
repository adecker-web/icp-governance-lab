import {labels} from './reader.mjs';
const valid=(n,limit)=>Number.isSafeInteger(n)&&n>0&&n<limit;
export function operation([id,action,fn]){
 if(!Number.isSafeInteger(id)||typeof action!=='string'||!action||action==='ManageNeuron'||
   (action==='ExecuteNnsFunction'?typeof fn!=='string'||!fn:fn!==null))throw Error('Malformed reference');
 return fn||action;
}
// This independent reference is read only after the predictions have been recorded.
export function grade(rows,key){
 if(!rows.length||rows.length!==key.length)throw Error('Nonmatching key');
 return rows.map((r,i)=>{
  if(r[0]!==key[i][0]||i>0&&rows[i-1][0]>=r[0])throw Error('Unpaired filing');
  const truth=labels.indexOf(operation(key[i]));
  if(r.length!==14||r.slice(10).some(x=>x!==0&&!valid(x,labels.length)))throw Error('Invalid prediction');
  return [...r,truth];
 });
}
export const splits=['All filings','New exact titles','New normalized wording','Repeated wording'];
export const belongs=(r,s)=>[true,r[3]===1,r[2]===1,r[2]===0][s];
export function counts(rows){
 return splits.flatMap((_,s)=>{
  const part=rows.filter(r=>belongs(r,s));
  return [0,1,2,3].map(j=>{
   const ok=part.filter(r=>r[10+j]===r[14]).length;
   const defer=part.filter(r=>!r[10+j]).length;
   return [s,j,part.length,ok,part.length-ok-defer,defer];
  });
 });
}
