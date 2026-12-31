// Only the supplied interpretation and public syntax reach the search.
// The same phrase changes in all its positions, even in repeated edits.
import {parse,execute,combined} from '../compose61/reader.mjs';
import {predicates,authorizes} from '../scope57/logic.mjs';
import {slots} from './inference.mjs';
export function variants(text,map,table){
 if(!parse(text,map))throw Error('Unsupported draft');
 const words=new Map();
 function add(s,t){
  if(!slots[t].includes(map[s]))throw Error('Unknown phrase');
  words.set(s,t);
 }
 for(const line of text.split('\n')){
  const parts=line.slice(0,-1).split(' | ');
  add(parts.at(parts.length===2?1:2).slice(0,-11),0);
  if(parts.length===4){
   add(parts[1],2);
   const matches=predicates.filter(p=>parts[3].endsWith(' '+p)).map(p=>parts[3].slice(0,-1-p.length))
    .filter(s=>slots[1].includes(map[s]));
   if(matches.length!==1)throw Error('Ambiguous condition');
   add(matches[0],1);
  }
 }
 const base=Object.fromEntries([...words.keys()].map(s=>[s,map[s]]));
 function run(s,y){
  const p=parse(text,s===null?base:{...base,[s]:y});
  if(!p)throw Error('Invalid alternative');
  const allow=[0,1,2,3].map(w=>authorizes(combined(execute(p,w,table).at(-1))));
  return {s,y,allow};
 }
 const all=[run(null,null)];
 for(const [s,t] of words)for(const y of slots[t])if(base[s]!==y)all.push(run(s,y));
 return {base,all};
}
export function review(search,w,answer){
 if(!Number.isInteger(w)||w<0||w>3)throw Error('Invalid fact pattern');
 const {base,all}=search,initial=all[0].allow[w];
 const keys=[...new Set(all.filter(q=>q.allow[w]!==initial).map(q=>q.s))];
 const facts=keys.map(s=>[s,answer(s)]);
 const live=all.filter(q=>facts.every(([s,y])=>(s===q.s?q.y:base[s])===y));
 const outputs=new Set(live.map(q=>q.allow[w]));
 return {keys,initial,left:live.length,allow:outputs.size===1?live[0].allow[w]:null};
}
// The link and the offered alternative can each appear irrelevant alone.
// A jointly active replacement ban can still block the claim.
export function doubleError(table){
 const text=['Rule amber | allow settlement.','Rule cedar | permit settlement.',
  'Edit amber | replace | prohibit settlement | if the audit passed.'].join('\n');
 const assumed={allow:0,permit:0,replace:9,prohibit:0,if:5};
 const actual={...assumed,if:4,prohibit:1};
 const w=1,search=variants(text,assumed,table);
 return {text,assumed,actual,w,...review(search,w,s=>actual[s]),
         intended:authorizes(combined(execute(parse(text,actual),w,table).at(-1)))};
}
