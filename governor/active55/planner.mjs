// Each world fixes one hidden comparison and a planned false reply, 0 = none.
// There are 7 equally weighted slots per comparison, including unused late slots.
export const laws=[1,2,3,4,5,6];
export const flat=[1,1,1,1,1,1];
const worlds=laws.flatMap(m=>Array.from({length:7},(_,slot)=>({m,slot})));
const cache=new Map();
export function plan(prior){
 if(!Array.isArray(prior)||prior.length!==6||!prior.every(w=>Number.isInteger(w)&&w>=1&&w<=50))throw Error('Invalid prior');
 const id=prior.join(',');
 if(cache.has(id))return cache.get(id);
 const memo=new Map();
 function solve(left,t){
  if(!left.length)return {tree:0,cost:0};
  if(left.every(w=>w.m===left[0].m))return {tree:left[0].m,cost:0};
  if(t>6)return null;
  const key=t+':'+left.map(w=>7*w.m+w.slot).join('.');
  if(memo.has(key))return memo.get(key);
  let best=null;
  const weight=left.reduce((n,w)=>n+prior[w.m-1],0);
  for(let j=0;j<3;j++){
   const children=[[],[]];
   for(const w of left)children[((w.m>>j)&1)^+(w.slot===t)].push(w);
   const no=solve(children[0],t+1);
   if(!no)continue;
   const yes=solve(children[1],t+1);
   if(!yes)continue;
   const cost=weight+no.cost+yes.cost;
   if(!best||cost<best.cost)best={tree:[j,no.tree,yes.tree],cost};
  }
  memo.set(key,best);
  return best;
 }
 const p=solve(worlds,1);
 if(!p)throw Error('No six-question strategy');
 cache.set(id,p);
 return p;
}
export function validate(log){
 if(!Array.isArray(log)||log.length>6||!log.every(r=>Array.isArray(r)&&r.length===2&&[0,1,2].includes(r[0])&&[0,1].includes(r[1])))return null;
 const candidates=laws.filter(m=>log.filter(([j,b])=>((m>>j)&1)!==b).length<=1);
 return candidates.length===1?candidates[0]:null;
}
export function elicit(tree,respond){
 let p=tree;
 const log=[];
 while(Array.isArray(p)){
  if(log.length>=6)return {log,result:null};
  const j=p[0],bit=respond(j,log.length+1);
  if(![0,1].includes(bit))return {log,result:null};
  log.push([j,bit]);p=p[1+bit];
 }
 return {log,result:validate(log)===p?p:null};
}
export function possible(log){
 return laws.filter(m=>log.filter(([j,b])=>((m>>j)&1)!==b).length<=1);
}
