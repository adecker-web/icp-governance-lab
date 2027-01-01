import assert from 'node:assert/strict';
import catalog from './catalog.json' with {type:'json'};
import old from '../equivalence74/training.json' with {type:'json'};
import oldModel from '../equivalence74/model.json' with {type:'json'};
import {predict,shape} from '../equivalence74/network.mjs';
import {terms} from '../equivalence74/features.mjs';
import {baselines} from '../equivalence74/controls.mjs';
import {hash} from './io.mjs';

export const operations=catalog.operations.map(o=>o.name);
const stem=new Map(Object.entries({
 authorise:'authorize',authorized:'authorize',authorizing:'authorize',subnetworks:'subnet',subnetwork:'subnet',
 subnets:'subnet',permissions:'permission',dcs:'center',datacenter:'center',centers:'center',
 nodes:'node',providers:'provider',operators:'operator',versions:'version',canisters:'canister',principals:'principal',
 rules:'rule',elected:'elect',election:'elect',revisions:'version',replica:'guestos',recovery:'recover',recovering:'recover',
 creating:'create',creation:'create',adding:'add',removing:'remove',removal:'remove',assigning:'assign',assignment:'assign',
 modify:'update',modifying:'update',updating:'update',configuration:'config',changing:'change',upgrading:'upgrade',
 replacing:'replace',replacement:'replace',increasing:'increase',economics:'economic',neurons:'neuron',snapshots:'snapshot'
}));
const filler=new Set('a an in to for of with and or by the this from on new all some at as is be are proposal ic identifier number revision link'.split(' '));
const tokens=s=>s.split(' ').filter(t=>t&&!filler.has(t)).map(t=>stem.get(t)??t);
const overlap=(a,b)=>[...a].filter(k=>b.has(k)).length;
const jaccard=(a,b)=>{const n=overlap(a,b);return n/Math.max(1,a.size+b.size-n)};
const text=(name)=>{
 const words=tokens(name),pairs=words.slice(1).map((w,j)=>words[j]+' '+w);
 const set=new Set(words),raw=new Set(name.split(' '));
 const letters=new Set(words.flatMap(w=>[...(' '+w)].map((_,i)=>(' '+w+' ').slice(i,i+3))));
 return {words,pairs:new Set(pairs),set,raw,letters};
};
// Shared command vocabulary, including aliases observed during development.
const commands=new Set('add remove update change set deploy replace authorize elect create register deregister upgrade install stop start recover assign retire split delete publish revise merge'.split(' '));
const descriptors=operations.map(n=>text(n.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase()));
const quantize=x=>Math.min(16,Math.max(0,Math.round(x*16)));
const max=(rows,key)=>rows.reduce((a,b)=>!a||b[key]>a[key]?b:a,null);
const project=r=>{
 const b=Buffer.from(r.hidden,'base64'),v=Buffer.from(r.votes,'base64');
 assert.equal(b.length,1152);assert.equal(v.length,64);
 return {...r,...text(r.name),z:Array.from({length:576},(_,j)=>b.readInt16LE(2*j)),ballots:v};
};
function cosine(a,b,center){
 let x=0,y=0,z=0;
 for(let i=0;i<center.length;i++){
  const s=a[i]-center[i],t=b[i]-center[i];x+=s*t;y+=s*s;z+=t*t;
 }
 return x/Math.sqrt(y*z||1);
}
const pop=Array.from({length:256},(_,i)=>i.toString(2).split('1').length-1);
function semantic(a,b,center){
 let d=0;
 for(let i=0;i<64;i++)d+=pop[a.ballots[i]^b.ballots[i]];
 return {cos:cosine(a.z,b.z,center),vote:1-d/512};
}
export function library(rows){
 const docs=rows.map(project);
 assert.ok(docs.every(r=>operations.includes(r.label)));
 const all=docs.map(r=>r.label);
 const lookup=new Map(docs.map(r=>[r.name,r.label]));
 function retrieve(q,hide=false){
  const a=project(q);
  const ref=docs.filter(b=>(q.label===undefined||a.name!==b.name)&&(!hide||b.label!==q.label));
  assert.ok(ref.length&&(q.label===undefined||!ref.some(b=>b.name===q.name)));
  const center=a.z.map((_,i)=>ref.reduce((s,r)=>s+r.z[i],0)/ref.length);
  const by=operations.map(()=>[]);
  const neighbors=ref.map(b=>{
   const raw=jaccard(a.raw,b.raw),joined=jaccard(a.set,b.set),pair=jaccard(a.pairs,b.pairs);
   const chars=jaccard(a.letters,b.letters);
   const {cos,vote}=semantic(a,b,center);
   const score=0.35*raw+0.35*joined+0.15*chars+0.15*pair;
   const item={id:b.id,label:b.label,raw,joined,pair,chars,score,cos,vote};
   by[operations.indexOf(b.label)].push(item);return item;
  });
  const nearest=max(neighbors,'raw'),best=max(neighbors,'score'),related=max(neighbors,'cos');
  const command=commands.has(a.words[0]);
  const strongestSchema=Math.max(...descriptors.map(d=>jaccard(a.set,d.set)));
  const choices=descriptors.map((d,i)=>{
   const group=by[i],example=max(group,'score'),gen=max(group,'cos');
   const matched=overlap(a.set,d.set),coverage=matched/Math.max(d.set.size,1),similarity=jaccard(a.set,d.set);
   const phrase=jaccard(a.pairs,d.pairs),trigrams=jaccard(a.letters,d.letters);
   const verb=Number(a.words.length>0&&a.words[0]===d.words[0]);
   const schema=0.4*similarity+0.25*coverage+0.15*phrase+0.1*trigrams+0.1*verb;
   const lexical=example?.score??0;
   const fixed=Math.max(schema,lexical)+0.3*Math.min(schema,lexical);
   const values=[
    example?.raw??0,example?.joined??0,example?.pair??0,example?.chars??0,lexical,
    similarity,coverage,phrase,trigrams,verb,Math.min(schema,lexical),
    Number(operations[i]===nearest.label),Number(operations[i]===best.label),
    Number(operations[i]==='Motion'),Number(operations[i]==='Motion')*(1-best.score),
    Number(group.length>0),Math.min(1,group.length/10),
    Number(!command&&operations[i]==='Motion'),Number(operations[i]==='Motion')*(1-strongestSchema),
    Number(matched>0&&similarity===strongestSchema),Number(coverage===1),schema,Number(example?.raw===1),
    Number(!command&&operations[i]===best.label),Number(verb&&coverage>=0.66),
    Math.max(0,1-(d.set.size-matched)/2)*Number(matched>0),
    // All four decoder-derived features can be removed without changing the candidate set.
    Math.max(0,gen?.cos??0),Math.max(0,(gen?.vote??0)-0.5)*2,
    Number(operations[i]===related.label),Math.max(0,example?.cos??0)
   ];
   assert.ok(values.every(Number.isFinite));
   return {i,features:values.map(quantize),schema,fixed,example:example?.id??null,semantic:gen?.id??null};
  });
  const source=max(choices,'schema').i,hybrid=max(choices,'fixed').i;
  // Identical, purely lexical shortlist for both versions of the readout.
  const shortlist=[...new Set([operations.indexOf(nearest.label),source,operations.indexOf('Motion'),
   ...choices.slice().sort((a,b)=>b.fixed-a.fixed||a.i-b.i).map(c=>c.i)])].slice(0,9);
  return {choices,shortlist,nearest,related,source,hybrid};
 }
 return {all,lookup,retrieve};
}
export function controls(rows,frequencies){
 const labels=[...new Set(rows.map(r=>r.label))].sort();
 const vocab=[...new Set(rows.flatMap(r=>terms(r.name)))].sort();
 const encode=(name,vocab)=>{
  const t=terms(name);return {terms:t,lexical:t.map(w=>vocab.indexOf(w)).filter(j=>j>=0)};
 };
 const t={labels,vocab,lessons:rows.map((r,j)=>[j,labels.indexOf(r.label)]),
  lines:rows.map(r=>encode(r.name,vocab)),hashes:rows.map(r=>hash(r.name)),counts:labels.map(y=>frequencies[y]??0)};
 const classify=baselines(t);
 return (q,r)=>{
  const a=encode(q.name,old.vocab);
  const z=[0,11,28,44,63,87,99,120].flatMap((k,j)=>q.bits[k]==='1'?[old.vocab.length+j]:[]);
  const oldClass=predict(oldModel.w,[...a.lexical,...z,old.vocab.length+8],shape(old));
  const fixed=classify(encode(q.name,vocab),q.name,hash(q.name)).map(j=>operations.indexOf(labels[j]));
  if(fixed[1]===-1)assert.equal(operations[fixed[2]],r.nearest.label);
  return [operations.indexOf(old.labels[oldClass]),...fixed,r.source,r.hybrid];
 };
}
