import assert from 'node:assert/strict';
import {library,operations} from './evidence.mjs';
import {train} from './rank.mjs';
import {hash,save,load} from './io.mjs';
import manifest from '../gen51/manifest.json' with {type:'json'};
import t from '../equivalence74/training.json' with {type:'json'};
import feedback from '../equivalence74/targets.json' with {type:'json'};
export function lessons(rows){
 const lib=library(rows);
 return rows.flatMap((r,j)=>{
  const y=operations.indexOf(r.label);
  assert.ok(y>=0);
  return (j%3===0&&rows.some(s=>s!==r&&s.label===r.label)?[false,true]:[false]).map(hide=>{
   const {choices,shortlist}=lib.retrieve(r,hide);
   const negatives=shortlist.map(k=>choices[k]).filter(c=>c.i!==y);
   const rivals=negatives.sort((a,b)=>b.fixed-a.fixed||a.i-b.i).slice(0,8);
   return [+r.miss,choices[y].features,...rivals.map(r=>r.features)];
  });
 });
}
export function prepare(dev){
 const {rows,checkpoints}=dev;
 const frequencies=Object.fromEntries(t.labels.map((s,i)=>[s,t.counts[i]]));
 for(const [,label] of feedback)frequencies[label]=(frequencies[label]??0)+1;
 const data=lessons(rows),base=lessons(rows.filter(r=>!r.extra));
 const index=rows.map(r=>[r.id,hash(r.name),r.label,r.miss]);
 const training={decoder:manifest.model,checkpoints,index,frequencies,data,base};
 const fits={rank:train(data),noGen2:train(data,{plain:true}),uniform:train(data,{uniform:true}),initial:train(base)};
 return {training,fits};
}
if(import.meta.main){
 const {training,fits}=prepare(load('development'));
 save('training',training);save('models',fits);
 for(const [k,r] of Object.entries(fits))console.log(k,r.trace.at(-1),r.w.join());
}
