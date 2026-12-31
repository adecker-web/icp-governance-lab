// Additional source-assisted diagnostic. Walk back from each final rule.
// A removal or replacement severs all dependence on earlier versions.
// A reversal of the empty state is still empty. Unanswered queries cause a hold.
import {parse,transition,combined} from '../compose61/reader.mjs';
import {predicates,authorizes} from '../scope57/logic.mjs';
import {slots} from './inference.mjs';

export function backward(text,map,table,w,ask){
 const parsed=parse(text,map);
 if(!parsed||!Number.isInteger(w)||w<0||w>3)return null;
 const lines=text.split('\n').map(s=>s.slice(0,-1).split(' | '));
 const book=new Map(),trail=[];
 const read=(s,t)=>{
  if(!book.has(s))book.set(s,ask(s));
  const y=book.get(s);
  return slots[t].includes(y)?y:null;
 };
 const command=s=>{
  const y=read(s.slice(0,-11),0);
  return y===null?null:[1,2,5,8][y];
 };
 const undo=(m,n)=>n%2?transition(table,8,m,1):m;
 function last(which){
  let flips=0;
  for(let i=parsed.steps.length-1;i>=0;i--){
   const e=parsed.steps[i];
   if(e.target!==which)continue;
   const [,operation,alternative,guard]=lines[i+2];
   const match=predicates.filter(p=>guard.endsWith(' '+p)).map(p=>guard.slice(0,-p.length-1))
    .filter(s=>slots[1].includes(map[s]));
   if(match.length!==1)return null;
   const link=read(match[0],1);
   if(link===null)return null;
   // Undo the reader's polarity before applying the verified one.
   const applies=Boolean((e.on>>w)&1)===(map[match[0]]===link);
   if(!applies){trail.push([which,i+1,'inactive']);continue;}
   const op=read(operation,2);
   if(op===null)return null;
   trail.push([which,i+1,['keep','remove','reverse','replace'][op-6]]);
   if(op===6)continue;
   if(op===7)return 0;
   if(op===8){flips++;continue;}
   const m=command(alternative);
   return m===null?null:undo(m,flips);
  }
  trail.push([which,0,'start']);
  const m=command(lines[which][1]);
  return m===null?null:undo(m,flips);
 }
 const x=last(0);if(x===null)return null;
 const y=last(1);if(y===null)return null;
 const pair=[x,y],effect=combined(pair);
 return {pair,effect,allow:authorizes(effect),keys:[...book.keys()],trail};
}
