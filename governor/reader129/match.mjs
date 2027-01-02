// A separate scorer for each corpus. No evaluation examples contribute to the
// text statistics, centering, negative pairs or learned weights.
import {inputs,sets,prompts,reference,pairsets} from './inputs.mjs';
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
export function keys(x,y){
 let h=2166136261;
 for(const c of new TextEncoder().encode(JSON.stringify([x.rev,x.words,y.note])))h=Math.imul(h^c,16777619);
 return h>>>0;
}
export function engine(domain,record,extra=[]){
 const {fit}=sets[domain],all=fit.concat(sets[domain].test),p=prompts(domain);
 const bytes=Uint8Array.from(atob(record.x),c=>c.charCodeAt(0));
 if(bytes.length!==p.length*576)throw Error('Wrong state count');
 const vectors=p.map((_,i)=>unit(Array.from(new Int8Array(bytes.buffer,i*576,576))));
 const pair=inputs(domain).map(v=>v.map(t=>vectors[p.indexOf(t)]));
 const means=[0,1].map(k=>Array.from({length:576},(_,j)=>fit.reduce((s,_,i)=>s+pair[i][k][j],0)/fit.length));
 for(const row of extra){
  if(all.some(t=>t.id===row.id)||row.vectors.length!==2||row.vectors.some(v=>v.length!==576||!v.every(Number.isFinite)))
   throw Error('Invalid added example');
  all.push(row);pair.push(row.vectors.map(unit));
 }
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
export function fit(rows,n){
 const w=new Float64Array(n),g=w.slice(),x=rows.map(t=>Float64Array.from(t.slice(0,n),v=>v/10000));
 for(let pass=0;pass<120;pass++){
  g.fill(0);
  for(let i=0;i<x.length;i+=2){
   const a=x[i],b=x[i+1];let u=0,v=0;
   for(let j=0;j<n;j++){u+=w[j]*a[j];v+=w[j]*b[j]}
   const gap=Math.min(0,u-v-1),p=gap+0.4*(u-1),q=0.4*(v+1)-gap;
   for(let j=0;j<n;j++)g[j]+=p*a[j]+q*b[j];
  }
  for(let j=0;j<n;j++)w[j]-=0.12*(g[j]/(x.length/2)+(j===0?0:j<=sparse?0.008:0.06)*w[j]);
 }
 if(!w.every(x=>Number.isFinite(x)&&Math.abs(x)<100))throw Error("Unstable fit");
 return Array.from(w,x=>Math.round(x*1000000)||0);
}
export function predict(engine,models,x,y){
 const f=engine.feature(x,y);
 // Word-only baseline uses the original unrounded coverage.
 const score=w=>-Math.round(dot(w,f)/10000)||0;
 return [Math.round(1e6*(1-cover(words(y.note),new Set(x.words)))),...models.map(score)];
}
export function evaluateModel(d,record,models){
 const e=engine(d,record);
 function scores(x,y){return predict(e,models,x,y)}
 const matrix=s=>pairsets[s].map(([x,y],i)=>{
  const before=reference[s]?.[i],a=scores(x,x),b=scores(x,y);
  if(before&&(before[0]!==x.id||before[1]!==y.id||a[0]!==before[7]||b[0]!==before[8]))throw Error('Phase 128 differs');
  return [...(before?before.slice(0,7):[x.id,y.id,x.role,x.role,1,keys(x,x),keys(x,y)]),
   ...a.flatMap((v,i)=>[v,b[i]]),...(before?before.slice(9):[])];
 });
 if(d)return [matrix(1),matrix(2)];
 const retrieval=pairsets[0].map(([x])=>{
  const list=sets[0].test.filter(y=>y.role===x.role).map(y=>({id:y.id,key:keys(x,y),s:scores(x,y)}));
  if(new Set(list.map(r=>r.key)).size!==list.length)throw Error('Tied key');
  const ranks=[],winner=[];
  for(let k=0;k<3;k++){
   list.sort((a,b)=>a.s[k]-b.s[k]||a.key-b.key);
   ranks.push(1+list.findIndex(p=>p.id===x.id));winner.push(list[0].id);
  }
  return [x.id,x.role,list.length,...ranks,...winner];
 });
 return [matrix(0),retrieval];
}
