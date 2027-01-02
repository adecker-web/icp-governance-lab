// A small least-squares head on top of the frozen reader and the new rank-four adapter.
// No package dependencies. Round scores before comparison in the browser and on IC.
import {normal} from './inputs.mjs';
export const names=['Program checks','Word overlap','Reader without interface','Reader with interface'];
const words=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)??[]);
const coverage=(a,b)=>[...a].filter(k=>b.has(k)).length/Math.max(1,a.size);
function digest(s){
 let h=2166136261;
 for(const c of new TextEncoder().encode(s))h=Math.imul(h^c,16777619);
 return h>>>0;
}
export function pairs(series,hard=false){
 return series.map((x,i)=>{
  const pool=series.slice(i+1).concat(series.slice(0,i))
   .filter(y=>normal(y.note)&&normal(y.note)!==normal(x.note));
  const same=pool.find(y=>x.role===y.role&&x.rev!==y.rev);
  const y=hard?same:pool.find(y=>x.role!==y.role&&x.rev===y.rev)??same??pool[0];
  return [x,y];
 }).filter(([,y])=>y);
}
function describe(x,y,change,logits){
 const note=words(y.note),lex=coverage(note,new Set(x.words));
 const scores=logits.slice(1),target=scores.splice(x.role-1,1)[0];
 const diff=(target-Math.max(...scores))/10000;
 const margin=diff/(1+Math.abs(diff));
 const d=change.delta;
 const methods=words(d?Object.values(d).flat().join(' '):'');
 const overlap=coverage(note,methods),removed=Number(Boolean(d?.removed.length));
 const saysRemoved=Number(/\b(remov\w*|delet\w*|drop\w*)\b/.test(normal(y.note)));
 const structural=Number(Boolean(d&&methods.size));
 const v=[1,lex,margin,lex*margin,Number(!!d),structural,overlap,removed*saysRemoved,structural*lex,margin*overlap];
 // Digest only the presented inputs, before combining matching and substituted rows.
 return {v,key:digest(JSON.stringify([x.target,x.wasm,x.words,d,y.note]))};
}
function dot(b,v){return b.reduce((n,k,i)=>n+k*v[i],0)}
function train(rows,size){
 let w=Array(size).fill(0);
 for(let j=0;j<400;j++){
  const g=w.map((x,i)=>i?0.01*x:0);
  for(const [n,{v}] of rows.entries()){
   const e=(dot(w,v)-(n%2))/rows.length;
   for(let i=0;i<size;i++)g[i]+=e*v[i];
  }
  w=w.map((x,i)=>x-0.12*g[i]);
 }
 return w.map(x=>Math.round(x*1e8)/1e8);
}
export function rank(inputs,interfaces,predictions){
 const fit=inputs.filter(x=>x.split==='fit'),test=inputs.filter(x=>x.split==='test');
 const descriptor=(x,y)=>describe(x,y,interfaces.find(z=>z.id===x.id),
   [y.id,...predictions.find(z=>z[0]===y.id)[2]]);
 const observations=pairs(fit).flatMap(([x,y])=>[descriptor(x,x),descriptor(x,y)]);
 const heads=[4,10].map(n=>train(observations,n));
 const scores=({v})=>[0,1-v[1],...heads.map(h=>dot(h,v))].map(v=>Math.round(1e6*v));
 const groups=[...new Set(test.map(p=>p.rev))];
 function matrix(hard){
  const keys=new Set();
  return pairs(test,hard).map(([x,y])=>{
   const a=descriptor(x,x),b=descriptor(x,y);
   for(const {key} of [a,b]){
    if(keys.has(key))throw Error('Nonunique tie digest');
    keys.add(key);
   }
   const p=scores(a),q=scores(b);
   return [x.id,y.id,x.role,groups.indexOf(x.rev)+1,Number(x.role===y.role),a.key,b.key,...p.flatMap((v,i)=>[v,q[i]])];
  });
 }
 return {heads,fitCount:observations.length/2,evidenceRows:matrix(false),extra:matrix(true)};
}
