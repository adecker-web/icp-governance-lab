import {count,tally,effects} from './logic.mjs';
// Synthetic structural test. Syntax is supplied, meanings are learned. A/B/C
// are audit passed, notice arrived and the registry entry is complete.
export const facts=['the audit passed','the notice arrived','the record is complete'];
export function makeNested(list){
 const verbs=list.slice(0,4).flat(2).sort(),links=list.slice(4).flat(2).sort();
 const rows=[];
 for(let i=0;i<32;i++)for(let j=0;j<16;j++){
  const p=(i+j)%3;
  const names=[verbs[i],verbs[(i+j+1)%32],links[j],links[(j+i+1)%16],links[(j+7)%16]];
  const [v,w,a,b,c]=names;
  const guard=(link,fact,part)=>({link,fact,part});
  const program={both:[guard(a,p,guard(b,(p+1)%3,{v})),guard(c,(p+2)%3,{v:w})]};
  rows.push({p,names,program});
 }
 return rows;
}
export function execute(program,meanings,world){
 if(program.both){
  const [a,b]=program.both.map(p=>execute(p,meanings,world));
  return a===null||b===null?null:a|b;
 }
 if(program.v)return effects[meanings[program.v]]??null;
 const k=meanings[program.link];
 if(k!==4&&k!==5)return null;
 const bit=(world>>program.fact)&1;
 if(bit!==5-k)return 0;
 return execute(program.part,meanings,world);
}
export function expected(row,truth,world){
 const [v,w,a,b,c]=row.names.map(s=>truth[s]);
 const bits=[!!(world&1),!!(world&2),!!(world&4)];
 const q=bits.slice(row.p).concat(bits.slice(0,row.p));
 const first=(q[0]===(a===4))&&(q[1]===(b===4)),second=q[2]===(c===4);
 const present=[first?v:null,second?w:null].filter(t=>t!==null);
 return Number(present.some(t=>t===0||t===2))+2*present.includes(1)+4*present.includes(2)+8*present.includes(3);
}
export const worlds=Array.from({length:8},(_,i)=>i);
export function nested(rows,truth,learned){
 const z=count();
 for(const r of rows)tally(z,worlds.map(i=>execute(r.program,learned,i)),worlds.map(i=>expected(r,truth,i)));
 return z;
}
