// The same raw feature extractor is used for out-of-fold learning and final inference.
import {engine} from './engine.mjs';
import {predict} from '../reader129/match.mjs';
import {pairs} from '../risk127/rank.mjs';
export const dimension=18;
export function partition(fit){
 const group=new Map();
 for(const p of fit)if(!group.has(p.rev))group.set(p.rev,group.size%5);
 return Array.from({length:5},(_,fold)=>({
  train:fit.filter(p=>group.get(p.rev)!==fold),
  validate:fit.filter(p=>group.get(p.rev)===fold)
 }));
}
export function examples(group){
 const seen=new Set();
 return [...pairs(group),...pairs(group,true)].filter(([x,y])=>{
  const k=x.id+'-'+y.id;
  if(seen.has(k))return false;
  seen.add(k);return true;
 });
}
export function comparison(train,test,vectors,models){
 const e=engine(train,test,vectors),cache=new Map();
 function raw(x,y){
  const key=x.id+'-'+y.id;
  if(!cache.has(key))cache.set(key,predict(e,models,x,y));
  return cache.get(key);
 }
 // Compare this description against unrelated training changes and this
 // change against other training descriptions. Use no alternative test inputs.
 function describe(x,y){
  const same=train.filter(p=>p.role===x.role),ref=same.length>=8?same:train;
  const output=raw(x,y);
  const controls=[ref.map(p=>raw(x,p)),ref.map(p=>raw(p,y))];
  const [a,b,c]=output.map(x=>x/1e6);
  const clip=v=>Math.max(-1,Math.min(1,v));
  const advantages=controls.flatMap(list=>output.map((score,k)=>
   list.reduce((u,v)=>u+Math.sign(v[k]-score),0)/list.length));
  const [u,v,w,i,j,l]=advantages;
  const dissimilar=Math.abs(b-c);
  const direct=[1,1-a,clip(-b),clip(-c),...advantages.map(t=>0.65*t)];
  const confidence=[Math.min(u,i),Math.min(v,j),Math.min(w,l),
   Math.abs(u-i),Math.abs(v-j),Math.abs(w-l),clip(dissimilar),clip((c-b)*(1-a))];
  const features=Int32Array.from([...direct,...confidence.map(t=>0.4*t)],v=>Math.round(v*1e4));
  if(features.length!==dimension)throw Error('Feature length');
  return {output,features};
 }
 return {describe};
}
export function suspicion(w,features){
 if(w.length!==dimension||features.length!==dimension)throw Error('Invalid resolver');
 let s=0;
 for(let i=0;i<w.length;i++)s+=w[i]*features[i];
 if(!Number.isSafeInteger(s))throw Error('Score overflow');
 return -Math.round(s/1e4)||0;
}
