import assert from 'node:assert/strict';
import {clean} from '../equivalence74/features.mjs';
import {load,save,hash} from './io.mjs';
import {library,controls,operations} from './evidence.mjs';
import {methods,order,score} from './rank.mjs';
import {live} from './api.mjs';
import models from './models.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};

const {rows:dev,checkpoints:trained}=load('development');
assert.deepEqual(trained,training.checkpoints);
assert.deepEqual(dev.map(r=>[r.id,hash(r.name),r.label,r.miss]),training.index);
const all=library(dev),initial=library(dev.filter(r=>!r.extra)),base=controls(dev,training.frequencies);
const {rows:questions,checkpoints}=load('holdout');
const matrices=r=>r.shortlist.map(i=>r.choices[i].features);
const pick=(m,r)=>r.shortlist[order(m.w,matrices(r))[0]];
const lab=await live(opening.id),rows=[];
for(let i=0;i<questions.length;i+=32){
 const group=questions.slice(i,i+32);
 for(const r of group)assert.deepEqual(Object.keys(r).sort(),['bits','hidden','name','votes']);
 const retrieved=group.map(q=>all.retrieve(q));
 const ranks=await lab.rank(retrieved.map(matrices));
 for(const [j,q] of group.entries()){
  const r=retrieved[j],initialView=initial.retrieve(q);
  const x=matrices(r),top=ranks[j].slice(0,3).map(k=>r.shortlist[k]),winner=r.choices[top[0]];
  const margin=score(models.rank.w,x[ranks[j][0]])-score(models.rank.w,x[ranks[j][1]]);
  const preds=[top[0],pick(models.noGen2,r),pick(models.uniform,r),pick(models.initial,initialView),...base(q,r)];
  assert.equal(preds.length,methods.length);
  const flags=[];
  if(winner.example===null)flags.push('unseen');
  if(r.nearest.raw<0.4)flags.push('weak');
  if(winner.i!==r.hybrid&&operations[winner.i]!==r.nearest.label)flags.push('disagree');
  if(margin<500000)flags.push('close');
  const raw=r.nearest.raw;
  rows.push({digest:hash(q.name),preds,top,shortlist:r.shortlist,flags,margin,nearest:r.nearest.id,related:r.related.id,
   precedent:winner.example,semantic:winner.semantic,raw,features:Buffer.from(x.flat()).toString('base64')});
 }
}
const seen=new Set(),byName=new Map(questions.map((r,i)=>[r.name,i]));
const proposals=load('later-titles').map(([id,s])=>{
 const name=clean(s),i=byName.get(name);
 if(!name)return [id,hash(s),-1,'empty'];
 assert.ok(i!==undefined);
 const group=all.lookup.has(name)?'known':seen.has(name)?'repeat':'primary';
 seen.add(name);return [id,hash(s),i,group];
});
assert.equal(seen.size,rows.length);
save('predictions',{lab:opening.id,methods,windows:load('later-window'),checkpoints,rows,proposals});
