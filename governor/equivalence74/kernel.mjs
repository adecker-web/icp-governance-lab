import {inferTerm} from '../semantics73/network.mjs';
import {analyze,worlds,report} from '../semantics73/read.mjs';
import {join,evaluate} from '../integrated68/kernel.mjs';

// A cube is a conjunction. Each ternary digit omits, requires or negates A, B or C.
const digits=k=>[0,1,2].map(j=>Math.floor(k/3**j)%3);
export const holds=(k,s)=>digits(k).every((t,j)=>t===0||((s>>j)&1)===2-t);
const cost=k=>digits(k).filter(Boolean).length;
const cubes=Array.from({length:27},(_,k)=>worlds.reduce((m,s)=>m+(holds(k,s)?1<<s:0),0));
const memo=new Map([[0,[]]]);
function minimal(mask){
 if(memo.has(mask))return memo.get(mask);
 // Exact cover by a union. Allow overlap, but never include an extra world.
 const best=Array(256);best[0]={score:0,list:[]};
 for(let union=0;union<mask;union++){
  if(!best[union])continue;
  cubes.forEach((c,k)=>{
   const next=union|c;
   if(next===union||(next&~mask))return;
   const score=best[union].score+32+cost(k);
   if(!best[next]||score<best[next].score)best[next]={score,list:[...best[union].list,k]};
  });
 }
 const out=best[mask].list.sort((a,b)=>a-b);
 memo.set(mask,out);return out;
}
export const normal=({lo,hi})=>[minimal(lo).slice(),minimal(hi).slice()];
export const formula=cs=>cs.map(k=>digits(k).map((d,i)=>d?(d===2?'¬':'')+'ABC'[i]:'').filter(Boolean).join(' ∧ ')||'Always')
 .map(t=>cs.length>1&&t.includes(' ∧ ')?'('+t+')':t).join(' ∨ ')||'Never';
export function mismatch(proof,a){
 if(!Array.isArray(proof)||proof.length!==2||![...proof].every(cs=>Array.isArray(cs)&&cs.length<=8&&
    [...cs].every(k=>Number.isInteger(k)&&k>=0&&k<=26)))return -1;
 for(const s of worlds){
  if(proof.some((cs,j)=>cs.some(k=>holds(k,s))!==!!(((j?a.hi:a.lo)>>s)&1)))return s;
 }
 return null;
}
export const reasons=['No change','Wording resolved','Other checks remain','Ambiguous or conflicting',
 'Incomplete facts','Example or source mismatch','Proof mismatch','Permission alone is insufficient'];
export function decide(v,before,answer,reason){
 const prior=join(evaluate(v)[1],answer);
 if(before!==prior)throw Error('Original decision mismatch');
 if(reason)return [before,before,reason];
 if(v[7]!==2||answer!==0)return [before,before,answer===2?7:0];
 const independent=join(...v.filter((_,i)=>i!==7));
 return [before,independent,independent===0?1:2];
}
// Only the fixed corpus is accepted. The caller may challenge the certificate,
// change facts, or add an independent stop. No query can remove a recorded stop.
export function query(row,facts,changes={}){
 return {text:row.text,facts,examples:row.examples,proof:row.proof,stop:0,...changes};
}
export function resolve(row,q){
 const {v,forms,examples}=row;
 const valid=Array.isArray(q.facts)&&q.facts.length===3&&[...q.facts].every(f=>[0,1,2].includes(f));
 if(!valid||![0,1,2].includes(q.stop))return [2,2,5];
 const checks=v.slice();checks[9]=join(v[9],q.stop);
 const a=analyze(forms,inferTerm(examples));
 const [,answer,prior]=report(a,q.facts,checks);
 if(q.text!==row.text||JSON.stringify(q.examples)!==JSON.stringify(examples)||inferTerm(q.examples)===6)
  return [prior,join(prior,2),5];
 const reason=a.status!==0?3:a.variants.some(t=>mismatch(q.proof,t)!==null)?6:q.facts.includes(2)?4:0;
 if(reason)return [prior,join(prior,2),reason];
 return decide(checks,prior,answer,reason);
}
