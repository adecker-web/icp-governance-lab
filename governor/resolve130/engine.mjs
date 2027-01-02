// Phase 129 features with explicit fold-local examples and already decoded states.
// Keep extraction and learned weights identical on the prior full training sets.
import {pairs} from '../risk127/rank.mjs';
export const sparse=12,width=sparse+1+576;
const words=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)??[]);
const stem=w=>w.replace(/ies$/,'y').replace(/(ation|ments?|ing|ed|ers?|s)$/,'').slice(0,7);
const roots=s=>new Set([...s].map(stem).filter(w=>w.length>=3));
const grams=s=>new Set([...s].flatMap(w=>Array.from({length:Math.max(0,w.length-2)},(_,i)=>w.slice(i,i+3))));
function common(a,b){return [...a].filter(w=>b.has(w))}
const frac=(a,b)=>b?a/b:0;
const cover=(a,b)=>frac(common(a,b).length,a.size);
const cos=(a,b)=>frac(common(a,b).length,Math.sqrt(a.size*b.size));
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
function unit(v){
 const norm=Math.sqrt(dot(v,v));
 return v.map(x=>frac(x,norm));
}
export function engine(fit,test,vectors){
 const all=fit.concat(test);
 const pair=all.map(t=>vectors.get(t.id).map(unit));
 const means=[0,1].map(k=>Array.from({length:576},(_,j)=>fit.reduce((s,_,i)=>s+pair[i][k][j],0)/fit.length));
 const df=new Map();
 for(const t of fit)for(const w of new Set([...words(t.note),...t.words]))df.set(w,(df.get(w)??0)+1);
 const weight=w=>1+Math.log((fit.length+1)/((df.get(w)??0)+1));
 const mass=ws=>[...ws].reduce((s,w)=>s+weight(w),0);
 const docs=new Map(all.map((t,i)=>{
  const [note,code]=pair[i].map((v,k)=>unit(v.map((x,j)=>x-means[k][j])));
  const a=words(t.note),b=new Set(t.words);
  return [t.id,{a,b,note,code,ra:roots(a),rb:roots(b),ga:grams(a),gb:grams(b)}];
 }));
 function feature(x,y){
  const {b,rb,gb,code}=docs.get(x.id),{a,ra,ga,note}=docs.get(y.id);
  const hits=common(a,b),h=mass(hits),na=mass(a),nb=mass(b);
  const lexical=[1,cover(a,b),cover(b,a),cos(a,b),frac(h,na),frac(h,Math.sqrt(na*nb)),
   cover(ra,rb),cos(ra,rb),cos(ga,gb),cover(ga,gb),Math.min(1,hits.length/4),
   Math.min(1,common(ra,rb).length/4)];
  const relation=code.map((z,j)=>24*z*note[j]);
  return Int32Array.from([...lexical,dot(note,code),...relation],x=>Math.round(10000*x));
 }
 function training(){
  const list=[],seen=new Set();
  for(const [x,y] of [...pairs(fit),...pairs(fit,true)]){
   const k=x.id+'-'+y.id;if(seen.has(k))continue;seen.add(k);
   list.push(feature(x,x),feature(x,y));
  }
  return list;
 }
 return {feature,training};
}
