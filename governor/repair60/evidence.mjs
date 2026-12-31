// Deduce the requested property, retaining every possibility within two errors.
import {authorizes} from '../scope57/logic.mjs';
export const merge=t=>(t&15)|(t>>>4);
export function domain(k){
 const e=[0,1,2,5,8];
 if(k==='command')return e.slice(1);
 if(k==='link')return [0,1];
 if(!/^(grant|effects)[12]$/.test(k))throw Error('Unsupported task');
 return k.endsWith('1')?e:e.flatMap(x=>e.map(y=>x+16*y));
}
export const target=(k,t)=>k.startsWith('grant')?Number(authorizes(merge(t))):merge(t);
export function decode(k,plan){
 const values=domain(k),bits=k==='link'?1:k.endsWith('2')?8:4;
 if(!plan||plan.states.join()!==values.join()||plan.grant!==k.startsWith('grant')||
    plan.bits!==bits||!/^[0-7]+$/.test(plan.moves)||!(plan.limit>=1&&plan.limit<=40))throw Error('Invalid policy');
 const memo=new Map();
 let cursor=0;
 function build(live){
  if(!live.length)throw Error('Unsupported branch');
  const outcomes=new Set(live.map(([x])=>target(k,x)));
  const info={size:live.length};
  if(outcomes.size===1)return {...info,value:outcomes.values().next().value,cost:0};
  const key=live.map(([x,e])=>3*x+e).join();
  if(memo.has(key))return memo.get(key);
  const j=Number(plan.moves[cursor++]);
  if(!Number.isInteger(j)||j>=bits||!live.some(([x])=>((x^live[0][0])>>j)&1))throw Error('Nonseparating question');
  const next=[0,1].map(bit=>build(live.map(([x,e])=>[x,e+(((x>>j)&1)^bit)]).filter(([,e])=>e<=2)));
  const node={...info,j,next,cost:1+Math.max(...next.map(n=>n.cost))};
  memo.set(key,node);return node;
 }
 const root=build(values.map(x=>[x,0]));
 if(cursor!==plan.moves.length||plan.limit!==root.cost)throw Error('Incorrect depth or extra moves');
 return root;
}
export function decodeAll(plan){
 return Object.fromEntries(['grant1','grant2','effects1','effects2','command','link'].map(k=>[k,decode(k,plan[k])]));
}
// Data from the source must answer this exact policy and stop when resolved.
// Every prefix without an answer stays on hold. Extra replies invalidate a leaf.
export function replay(root,steps){
 if(!Array.isArray(steps))return {status:'invalid'};
 let node=root;
 for(const item of steps){
  if(!node.next||!Array.isArray(item)||item.length!==2||node.j!==item[0]||![0,1].includes(item[1]))return {status:'invalid'};
  node=node.next[item[1]];
 }
 return node.next?{status:'hold',j:node.j,size:node.size,cost:node.cost}:{status:'resolved',value:node.value,size:node.size};
}
// The source is isolated from the decoder. A fault index is a zero-based reply position.
export function transcript(root,t,bad=[]){
 const steps=[];
 let node=root;
 while(node.next){
  const j=node.j,bit=((t>>j)&1)^Number(bad.includes(steps.length));
  steps.push([j,bit]);node=node.next[bit];
 }
 return {steps,value:node.value};
}
export function histories(root,t,budget,inspect){
 function visit(node,steps,bad){
  if(!node.next){inspect(node.value,steps,bad);return;}
  const j=node.j,b=(t>>j)&1;
  visit(node.next[b],steps.concat([[j,b]]),bad);
  if(bad.length<budget)visit(node.next[1-b],steps.concat([[j,1-b]]),bad.concat(steps.length));
 }
 visit(root,[],[]);
}
