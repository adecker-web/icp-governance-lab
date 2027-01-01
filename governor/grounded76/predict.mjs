import {hash,save,load} from './io.mjs';
import {clean} from '../equivalence74/features.mjs';
import {families} from './family.mjs';
import {ops,library,rank,prefer,features} from './evidence.mjs';
import {methods} from './plan.mjs';
import {live} from './api.mjs';
import {refTable} from './check.mjs';
import {order,score} from '../retrieval75/rank.mjs';
import {operations,library as old} from '../retrieval75/evidence.mjs';
import oldModel from '../retrieval75/models.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import models from './models.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import assert from 'node:assert/strict';
const dev=load('dev'),{rows:items,checks}=load('encoded'),titles=load('titles');
assert.deepEqual(dev.reference.map(hash),training.reference);
assert.deepEqual(dev.rows.map(r=>[r.id,hash(r.name),r.label,r.error,r.family]),training.index);
const base=dev.rows.filter(q=>!q.extra),prior=old(base),lookup=library(dev.rows),initial=library(base);
function phase75(q){
 const r=prior.retrieve(q),x=features(r),top=order(oldModel.rank.w,x),i=r.shortlist[top[0]];
 const name=operations[i],margin=score(oldModel.rank.w,x[top[0]])-score(oldModel.rank.w,x[top[1]]);
 const ask=r.choices[i].example===null||r.nearest.raw<.4||(i!==r.hybrid&&name!==r.nearest.label)||margin<500000;
 return [ops.indexOf(name),ask];
}
const rows=[],lab=await live(opening.id);
const components=families([...dev.reference,...items.map(q=>q.name)]).slice(dev.reference.length);
const visible=new Set(dev.reference);
for(let j=0;j<items.length;j+=32){
 const batch=items.slice(j,j+32);
 for(const r of batch)assert.deepEqual(Object.keys(r).sort(),['hidden','name','votes']);
 const views=batch.map(q=>lookup(q)),matrices=views.map(features),ranks=await lab.rank(matrices),probes=[];
 batch.forEach((q,k)=>{
  const r=views[k],x=matrices[k],indices=ranks[k],learned=indices.map(i=>r.shortlist[i]);
  const choice=prefer(r,learned[0]),top=[choice,...learned.filter(i=>i!==choice)].slice(0,3);
  const selected=r.choices[choice],position=selected.field+1;
  const no=lookup(q,{useCode:false}),first=initial(q),[earlier,priorAsk]=phase75(q);
  const values={hybrid:choice,learned:learned[0],noCode:prefer(no,rank(models.noCode,no)[0]),
   initial:prefer(first,rank(models.initial,first)[0]),noGen2:prefer(r,rank(models.noGen2,r)[0]),
   phase75:earlier,majority:r.majority,exact:r.exact,nearest:r.nearest,keyword:r.keyword,bayes:r.bayes,
   code:r.codeTop,fixed:r.combined};
  const gap=score(models.rank.w,x[indices[0]])-score(models.rank.w,x[indices[1]]);
  const ref=refTable[choice]?.[position]??'';
  const flags=[];
  if(!ref||!selected.supported)flags.push('missing');
  if(choice!==learned[0]||choice!==r.combined)flags.push('conflict');
  if(r.candidates.length>1)flags.push('shared');
  if(gap<300000)flags.push('close');
  probes.push([Array(10).fill(0),priorAsk,choice,position,ref,!!flags.length]);
  rows.push({digest:hash(q.name),family:components[j+k],known:visible.has(q.name),top,
   preds:methods.map(m=>values[m]),shortlist:r.shortlist,features:Buffer.from(x.flat()).toString('base64'),
   gap,priorAsk,flags,position,example:selected.example,supported:selected.supported});
 });
 const gates=await lab.gate(probes);
 assert.deepEqual(gates,probes.map(p=>p[1]||p[5]?2:0));
}
const index=new Map(items.map((q,i)=>[q.name,i])),seen=new Set(),chosen=new Set();
const proposals=titles.map(([id,line])=>{
 const name=clean(line);
 if(!name)return [id,hash(line),-1,'empty'];
 const i=index.get(name),r=rows[i];
 const group=r.known?'familiar':seen.has(i)?'repeat':r.family<dev.reference.length?'related':chosen.has(r.family)?'sibling':'primary';
 seen.add(i);chosen.add(r.family);
 return [id,hash(line),i,group];
});
assert.equal(seen.size,rows.length);
save('predictions',{lab:opening.id,methods,window:load('window'),checks,rows,proposals});
console.log('Rank and gate verified for',rows.length,'distinct inputs.',chosen.size,'components.',proposals.filter(p=>p[3]==='primary').length,'primary titles.');
