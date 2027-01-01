import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {origin} from '../context94/evidence.mjs';
import {fit as fit93,forecast as predict93} from '../adoption93/model.mjs';
import {fit as fit94,forecast as predict94} from '../context94/model.mjs';
import {lock as lock94} from '../context94/lock.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import adoption from '../adoption93/input.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import frozen from '../context94/lock.json' with {type:'json'};
import {save} from './io.mjs';

export function replay(examples,history,docs){
 const time=new Map(docs.map(x=>[x.id,x]));
 const training=[],audit=[];
 for(const row of examples){
  const [id,epoch,f]=row,c=row[6],y=row[11];
  const doc=time.get(id),t=origin(doc);
  const eligible=examples.filter(a=>close(time.get(a[0]).filed)<t);
  const ids=new Set(eligible.map(a=>a[0]));
  assert.ok(!ids.has(id)&&eligible.length===ids.size);
  const detail={id,t,ids:[...ids]};
  audit.push(detail);
  if(eligible.length<8){detail.skip='warmup';continue}
  const earlier=history.filter(x=>ids.has(x[0]));
  const at=history.find(r=>r[0]===id&&r[9]===1);
  assert.ok(at&&at[2]===f&&at[4]===c&&at[7]===y);
  assert.equal(earlier.filter(r=>r[9]).length,ids.size);
  const p=predict93(fit93(earlier),[at[3],f,1,c,at[5],at[6],0,1])[1][1];
  const [[ok,raw,lo,hi,,flags],[near]]=predict94(fit94(eligible),[...row.slice(2,11),p]);
  assert.equal(ok,1);
  detail.x=[f,p,raw,lo,hi,flags,near];
  if(flags&15){detail.skip='evidence';continue}
  training.push([id,epoch,f,p,raw,near,y]);
 }
 return {training,audit};
}
export function extract(){
 assert.deepEqual(lock94(),frozen);
 const {training,audit}=replay(context.train,adoption.train,notes.list);
 const data={train:training};
 const byId=new Map(notes.list.map(v=>[v.id,v]));
 for(const group of ['fresh','replay']){
  data[group]=context[group].map(({id,d,x})=>{
   const last=frozen.rows.find(a=>a.id===id);
   assert.equal(last.d,d);
   assert.ok(context.train.every(r=>close(byId.get(r[0]).filed)<byId.get(id).filed));
   if(d<0)return {id,d};
   const [[,raw,lo,hi,,flags],[n]]=last.answer;
   return {id,d,x:[x[0],x[9],raw,lo,hi,flags,n]};
  });
 }
 return {data,audit};
}
if(import.meta.main){
 const {data,audit}=extract();save('input',data);save('folds',audit);
 console.log('Chronological forecasts',data.train.length,'inactive',data.train.filter(r=>!r[6]).length,
  'excluded',audit.filter(a=>a.skip).map(a=>[a.id,a.skip]));
}
