// Pure display logic shared by the publication check and dashboard. Never
// pass input text, external URLs or free-form evidence through HTML.
import {actions,labels,evaluate,ensure} from './kernel.mjs';
export function reasons(v){
 const [,call]=evaluate(v);
 if(!call)return 'All ten checks passed';
 return v.flatMap((x,i)=>x?[labels[i]+' · '+actions[x]]:[]).join(' / ');
}
export function votes(rows,key){
 const settled=rows.filter(r=>['Rejected','Awaiting execution','Execution failed','Following','Reversed','No observed reversal'].includes(r.status));
 const definite=settled.filter(r=>r[key]!==2);
 return {decided:settled.length,definite:definite.length,
   aligned:definite.filter(r=>(r.status==='Rejected')===(r[key]===1)).length};
}
export function timing(rows){
 const matched=rows.filter(r=>r.timely);
 if(!matched.length)return null;
 const sum=k=>matched.reduce((n,r)=>n+r[k],0);
 const latency=sum('seconds'),ms=sum('ms');
 ensure(Number.isSafeInteger(latency)&&Number.isSafeInteger(ms));
 return {count:matched.length,latency,ms,instructions:matched.reduce((n,r)=>n+BigInt(r.instructions),0n).toString()};
}
