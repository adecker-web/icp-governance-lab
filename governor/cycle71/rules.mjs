// A, B and C mean signed authorization, stay cleared and audit complete.
// State indices 0..5 map to the mixed bit patterns 1..6.
import {ensure,join,evaluate} from '../integrated68/kernel.mjs';
export const states=[0,1,2,3,4,5];
export const meanings=['A','B','C','A and B','A and C','B and C','A and B and C',
 'A or B','A or C','B or C','A or B or C','Any two or more'];
export const rules=meanings.map((_,i)=>i);
const masks=[1,2,4,3,5,6,7,3,5,6,7];
export function condition(h,s){
 ensure(rules.includes(h)&&states.includes(s),'Outside the language');
 const b=s+1;
 if(h===11)return +[3,5,6].includes(b);
 const a=b&masks[h];
 return +(h<7?a===masks[h]:a!==0);
}
export const table=rules.map(h=>states.map(s=>condition(h,s)));
export const mask=list=>list.reduce((m,h)=>m|(1<<h),0);
export const members=m=>rules.filter(h=>m&(1<<h));
export const universe=mask(rules);
export const yes=states.map(q=>mask(rules.filter(h=>condition(h,q))));
export const answer=(m,t)=>!m?2:!(m&yes[t])?1:!(m&~yes[t])?0:2;
export function survivors(t,trace){
 ensure(states.includes(t)&&Array.isArray(trace)&&trace.length<=5);
 let m=universe,used=new Set();
 for(const row of trace){
  ensure(Array.isArray(row)&&row.length===2);
  const [q,b]=row;
  ensure(states.includes(q)&&q!==t&&!used.has(q)&&[0,1,2].includes(b),'Invalid evidence request');
  used.add(q);
  if(b===2)return 0;
  m&=b?yes[q]:~yes[q];
 }
 return m;
}
export function verifyTrace({t,trace,v}){
 const m=survivors(t,trace),evidence=answer(m,t);
 return {m,evidence,call:join(evaluate(v)[1],evidence)};
}
