import assert from 'node:assert/strict';
import {train} from '../retrieval75/rank.mjs';
import {library,rank,ops,assign,prefer} from './evidence.mjs';
import prior from '../retrieval75/manifest.json' with {type:'json'};
import {save,load,hash} from './io.mjs';
export function fit(records,useCode=true){
 const rows=assign(records),retrieve=library(rows),lessons=new Map();
 // Keep each family and operation once, preferring the first verified error if available.
 for(const r of rows){
  const key=r.family+'-'+r.label;
  if(!lessons.has(key)||r.error&&!lessons.get(key).error)lessons.set(key,r);
 }
 const data=[],ids=[];
 for(const q of lessons.values()){
  const key=ops.indexOf(q.label);assert.ok(key>=0);
  const r=retrieve({name:q.name,hidden:q.hidden,votes:q.votes},{skip:q.family,useCode});
  assert.equal(r.exact,-1);
  const negatives=r.shortlist.filter(i=>i!==key).slice(0,8);
  data.push([+q.error,...[key,...negatives].map(i=>r.choices[i].features)]);
  ids.push(q.id);
 }
 return {data,ids,model:train(data)};
}
export function prepare(dev){
 const {rows,reference}=dev,base=rows.filter(q=>!q.extra);
 const full=fit(rows),blind=fit(rows,false),initial=fit(base);
 assert.deepEqual(full.ids,blind.ids);
 const index=rows.map(r=>[r.id,hash(r.name),r.label,r.error,r.family]);
 const t={index,reference:reference.map(hash),lessons:full.ids,data:full.data,decoder:prior.decoder};
 const models={rank:full.model,noCode:blind.model,initial:initial.model,noGen2:train(full.data,{plain:true})};
 const retrieve=library(base),feedback=[];
 for(const q of rows.filter(q=>q.extra)){
  const r=retrieve({name:q.name,hidden:q.hidden,votes:q.votes}),learned=rank(initial.model,r)[0];
  feedback.push([q.id,q.error,q.label,ops[prefer(r,learned)],ops[learned],ops[r.combined]]);
 }
 return {training:t,models,feedback};
}
if(import.meta.main){
 const {training,models,feedback}=prepare(load('dev'));
 save('training',training);save('models',models);save('feedback',feedback);
 console.log('Lessons',training.data.length,'error exercises',training.data.filter(x=>x[0]).length);
 for(const subset of [feedback,feedback.filter(q=>q[1])])console.log('Development replay',subset.length,[3,4,5].map(k=>subset.filter(row=>row[k]===row[2]).length));
}
