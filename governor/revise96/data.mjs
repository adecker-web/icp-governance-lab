import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {label} from '../intent92/data.mjs';
import {lock as lock95} from '../calibrate95/lock.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import inputs from '../calibrate95/input.json' with {type:'json'};
import previous from '../calibrate95/lock.json' with {type:'json'};
import {cue} from './model.mjs';
import {save} from './io.mjs';

export function train(rows,docs){
 const labels=[],train=[],audit=[];
 for(const row of rows){
  const [id,,family,mask,dep,,,,,foot,target,y]=row;
  const doc=docs.get(id),code=cue(doc),name=label(doc);
  const skip=code===0?'base':code===1?'description':mask===16||dep===3||foot===3?'missing':target?'target':null;
  audit.push({id,code,name,family,skip});
  if(skip)continue;
  if(!labels.includes(name))labels.push(name);
  train.push([id,code,labels.indexOf(name)+1,y]);
 }
 return {train,audit,labels};
}
export function extract(){
 assert.deepEqual(lock95(),previous);
 const docs=new Map(notes.list.map(d=>[d.id,d]));
 const {train:rows,audit,labels}=train(context.train,docs);
 const data={train:rows,labels};
 const end=Math.max(...context.train.map(r=>close(docs.get(r[0]).filed)));
 for(const key of ['fresh','replay']){
  data[key]=inputs[key].map(({id,d,x},i)=>{
   const doc=docs.get(id),cur=context[key][i],prior=previous.rows.find(r=>r.id===id);
   assert.ok(end<doc.filed);assert.equal(cur.id,id);assert.equal(prior.d,d);
   if(d<0)return {id,d};
   const p=prior.delay[2];
   assert.equal(p,x[5]?x[1]:x[2]);
   return {id,d,x:[p,cue(doc),x[5]&15,x[6],cur.x[8]]};
  });
 }
 return {data,audit};
}
if(import.meta.main){
 const {data,audit}=extract();save('input',data);save('audit',audit);
 console.log('Training examples',data.train.length,'label names',data.labels);
}
