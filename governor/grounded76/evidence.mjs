import assert from 'node:assert/strict';
import catalog from './index.json' with {type:'json'};
import {common,words,families} from './family.mjs';
import {hash} from './io.mjs';
import {baselines} from '../equivalence74/controls.mjs';
import {terms} from '../equivalence74/features.mjs';
import {order} from '../retrieval75/rank.mjs';
export const ops=catalog.ops.map(o=>o.name),motion=ops.indexOf('Motion');
const stem=new Map(Object.entries({
 nodes:'node',operators:'operator',providers:'provider',subnets:'subnet',versions:'version',rules:'rule',
 canisters:'canister',settings:'setting',allocations:'allocation',neurons:'neuron',cycles:'cycle',
 limits:'limit',centers:'center',migrations:'migration',revisions:'version',updates:'update',
 updating:'update',change:'update',modify:'update',increase:'raise',deploying:'deploy',adding:'add',
 removal:'remove',removing:'remove',create:'create',creating:'create',electing:'elect',elected:'elect',
 unelect:'retire',configuration:'config',election:'elect',registrations:'register',membership:'membership',
 datacenter:'center',dcs:'center',known:'known',replicas:'replica',upgrading:'upgrade',authorized:'authorize'
}));
const pairs=w=>new Set(w.slice(1).map((v,j)=>w[j]+' '+v));
function tokens(name){
 const w=words(name).map(t=>stem.get(t)??t);
 return {w,set:new Set(w),pairs:pairs(w),raw:new Set(name.split(' '))};
}
const descriptor=s=>tokens(s.replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('_',' ').toLowerCase());
const descriptors=catalog.ops.map(o=>({name:descriptor(o.name),route:o.route&&descriptor(o.route[3]),fields:o.fields.map(f=>descriptor(f[2]))}));
const ratio=(n,d)=>n/Math.max(1,d);
function jac(a,b){const c=common(a,b);return ratio(c,a.size+b.size-c)}
const quantize=v=>Math.round(16*Math.min(1,Math.max(0,v)));
function match(a,b){
 const n=common(a.set,b.set),pair=jac(a.pairs,b.pairs);
 const fraction=ratio(n,b.set.size),j=jac(a.set,b.set);
 const verb=+(!!a.w.length&&a.w[0]===b.w[0]);
 return {n,pair,fraction,j,verb,score:.4*fraction+.35*j+.15*pair+.1*verb};
}
const pick=(a,key)=>a.reduce((v,r)=>!v||key(r)>key(v)?r:v,null);
const bits=Array.from({length:256},(_,i)=>i.toString(2).split('1').length-1);
function project(row){
 const h=Buffer.from(row.hidden,'base64'),v=Buffer.from(row.votes,'base64');
 assert.equal(h.length,1152);assert.equal(v.length,64);
 return {...tokens(row.name),h:Array.from({length:576},(_,i)=>h.readInt16LE(i*2)),v,
  name:row.name,id:row.id,op:ops.indexOf(row.label),family:row.family};
}
function sim(a,b,center){
 let n=0,x=0,y=0,d=0;
 for(let k=0;k<576;k++){
  const u=a.h[k]-center[k],v=b.h[k]-center[k];n+=u*v;x+=u*u;y+=v*v;
 }
 for(let k=0;k<64;k++)d+=bits[a.v[k]^b.v[k]];
 return {hidden:n/Math.sqrt(x*y||1),votes:1-d/512};
}
const empty={n:0,pair:0,fraction:0,j:0,verb:0,score:0};
const commands=new Set('merge add remove delete register deregister update raise set upgrade install authorize elect create deploy replace split stop start recover assign retire revise change migrate approve transfer reduce increase decrease'.split(' '));
function code(a,d,enabled){
 if(!enabled||!d.route)return {route:empty,parameter:empty,field:-1,full:0,value:0};
 const route=match(a,d.route);
 const fieldMatch=d.fields.map((f,i)=>{
  const p=match(a,f);
  return {...p,i,full:+(p.fraction===1&&p.n>=2)};
 });
 const best=pick(fieldMatch,v=>v.full*2+v.score);
 const parameter=best??empty,full=best?.full??0;
 const field=parameter.n>=2?best.i:-1;
 // A generic single word such as "node" does not establish a field.
 const v=field<0?0:parameter.score;
 const value=Math.max(route.score,v)+.25*Math.min(route.score,v)+.3*full;
 return {route,parameter:field<0?empty:parameter,field,full,value};
}
export function library(rows){
 const docs=rows.map(project);assert.ok(docs.every(r=>r.op>=0));
 const vocab=[...new Set(rows.flatMap(r=>terms(r.name)))].sort();
 const lookup=new Map(vocab.map((t,i)=>[t,i]));
 const encode=name=>({terms:terms(name),lexical:terms(name).map(t=>lookup.get(t)).filter(i=>i!==undefined)});
 const control=baselines({labels:ops,vocab,lines:rows.map(r=>encode(r.name)),lessons:docs.map((r,i)=>[i,r.op]),
  hashes:rows.map(r=>hash(r.name)),counts:ops.map((_,j)=>docs.filter(r=>r.op===j).length)});
 return function retrieve(input,{skip=null,useCode=true}={}){
  const a=project(input),ref=skip===null?docs:docs.filter(r=>r.family!==skip);
  assert.ok(ref.length);
  // Only the independent keyword rule from the text controls enters fitting.
  const [majority,,nearest,keyword,bayes]=control(encode(input.name),input.name,hash(input.name));
  const center=a.h.map((_,k)=>ref.reduce((n,r)=>n+r.h[k],0)/ref.length);
  const examples=ref.map(b=>{
   const raw=jac(a.raw,b.raw),j=jac(a.set,b.set),pair=jac(a.pairs,b.pairs);
   return {id:b.id,op:b.op,raw,j,pair,value:.4*raw+.4*j+.2*pair,...sim(a,b,center)};
  });
  const best=pick(examples,x=>x.value),hidden=pick(examples,x=>x.hidden),raw=pick(examples,x=>x.raw);
  const exact=ref.find(r=>r.name===input.name)?.op??-1;
  const codes=descriptors.map((d,i)=>({...code(a,d,useCode),i}));
  const source=pick(codes,r=>r.value),hasSource=source.value>0;
  const codeTop=hasSource?source.i:-1;
  const candidates=codes.filter(c=>c.full).map(c=>c.i);
  const field=candidates.length===1?candidates[0]:-1;
  const command=commands.has(a.w[0]),domain=keyword!==motion;
  const choices=descriptors.map((d,i)=>{
   const matches=examples.filter(e=>e.op===i),e=pick(matches,x=>x.value),g=pick(matches,x=>x.hidden),s=match(a,d.name);
   const c=codes[i],r=c.route,f=c.parameter;
   const values=[e?.raw??0,e?.j??0,e?.pair??0,+(i===raw.op),+(i===best.op),e?.value??0,
    +(i===exact),s.j,s.fraction,s.verb,s.pair,+(keyword===i),+(domain&&keyword===i),
    +(i===motion),+(!command&&i===motion),Math.min(1,matches.length/8),
    r.fraction,r.j,r.pair,f.score,c.full,c.value,+(codeTop===i),+(r.verb&&r.n>=2),+(field===i),
    +(s.n>=2&&s.fraction===1),Math.max(0,g?.hidden??0),((g?.votes??.5)-.5)*2,
    +(hidden.op===i),Math.max(0,e?.hidden??0)];
   assert.equal(values.length,30);
   const fixed=.45*(e?.value??0)+.25*s.score+.55*c.value+.40*+(domain&&i===keyword)+
    .24*+(!command&&i===motion)+.16*+(keyword===i&&i===motion);
   const supported=c.field>=0||r.n>=2||(r.fraction===1&&r.j>=.25);
   return {i,features:values.map(quantize),fixed,example:e?.id??null,field:c.field,supported};
  });
  const combined=exact>=0?exact:field>=0?field:pick(choices,c=>c.fixed).i;
  const shortlist=[...new Set([exact,field,combined,keyword,codeTop,best.op,raw.op,motion,
   ...choices.slice().sort((a,b)=>b.fixed-a.fixed||a.i-b.i).map(r=>r.i)].filter(i=>i>=0))].slice(0,9);
  assert.equal(shortlist.length,9);
  if(skip===null)assert.equal(nearest,raw.op);
  return {choices,shortlist,field,candidates,combined,codeTop,keyword,nearest,bayes,majority,exact,raw:raw.raw};
 };
}
export const features=r=>r.shortlist.map(i=>r.choices[i].features);
export const rank=(m,r)=>order(m.w,features(r)).map(k=>r.shortlist[k]);
export function prefer(r,learned){
 if(r.exact>=0)return r.exact;
 if(r.field>=0)return r.field;
 if(r.candidates.includes(r.keyword))return r.keyword;
 if(r.combined===r.codeTop&&r.choices[r.combined].supported)return r.combined;
 if(r.combined===r.keyword&&r.keyword!==motion)return r.combined;
 return learned;
}
export function assign(rows){
 const parts=families(rows.map(r=>r.name));
 return rows.map((r,i)=>({...r,family:parts[i]}));
}
