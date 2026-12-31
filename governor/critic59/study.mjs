// One action, up to two commands. The model supplies the vocabulary readings.
// Per-clause reference effects are evaluated independently of the compiler.
import {corpus,oracle} from '../scope57/study.mjs';
import {parse,compile,cell,authorizes} from '../scope57/logic.mjs';
import {allow} from './evidence.mjs';

export const names=['previous','old','fixed','noscores','native','words','letters'];
export const readers=['native','words','letters'];
export function blocks(held){
 return held.map(g=>[0,4,8,12].map(i=>g.slice(i,i+4)));
}
export function reference(held){
 return Object.fromEntries(held.flatMap((words,y)=>words.map(s=>[s,y])));
}
const lookup=map=>word=>Object.hasOwn(map,word)?[map[word]]:null;
function parts(text,map,ref){
 const rank=lookup(map),clauses=parse(text,rank);
 if(!clauses)return null;
 const bits=clauses.map(c=>ref?oracle([{k:map[c.v],link:c.link===null?null:map[c.link],p:c.p}]):compile([c],rank,false));
 return {clauses,bits,table:bits.reduce((a,b)=>a|b,0)};
}
export const read=(text,map)=>parts(text,map,false);
export function reports(held,arms){
 const truth=reference(held),lists=blocks(held);
 const rows=[];
 for(let i=0;i<4;i++)for(const row of corpus(lists,i)){
  const ref=parts(row.text,truth,true);
  if(!ref||ref.table!==row.key)throw Error('Reference disagreement');
  const models=Object.fromEntries(names.map(k=>[k,read(row.text,arms[k])]));
  if(!Object.values(models).every(x=>x&&x.bits.length===ref.bits.length))throw Error('Missing interpretation');
  rows.push({...row,block:i,ref,models});
 }
 return rows;
}
export const pack=(z,w)=>z.bits.reduce((m,t,i)=>m+16**i*cell(t,w),0);
export const accepts=(z,w)=>authorizes(cell(z.table,w));
export const guide=(row,w)=>readers.map(k=>pack(row.models[k],w));
export const aggregate=x=>(x&15)|(x>>4);

// Exhaustively seek the smallest number of different phrase readings that
// would defeat an approval. Keep repeated expressions consistent, including
// across the two clauses. The reference answers never enter the search.
export function challenge(text,map,w){
 const start=read(text,map);
 if(!start||!accepts(start,w))return null;
 const terms=[...new Set(start.clauses.flatMap(c=>c.link?[c.v,c.link]:[c.v]))];
 const proposed={...map};
 let best=null;
 function visit(i,edits){
  if(best&&edits.length>=best.edits.length)return;
  if(i===terms.length){
   const t=pack(read(text,proposed),w);
   if(!allow(t))best={edits,t};
   return;
  }
  const s=terms[i],prev=map[s];
  visit(i+1,edits);
  for(const k of prev<4?[0,1,2,3]:[4,5])if(k!==prev){
   proposed[s]=k;visit(i+1,[...edits,[s,prev,k]]);
  }
  proposed[s]=prev;
 }
 visit(0,[]);
 return best;
}
