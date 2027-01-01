import assert from 'node:assert/strict';
import {source,ns} from '../stall89/data.mjs';
import {features} from '../survival98/data.mjs';
import {end,marks} from '../survival98/model.mjs';
import {cue} from '../revise96/model.mjs';
import {notes,ref,relatives} from '../evidence101/memory.mjs';
import history from '../survival98/training.json' with {type:'json'};
import old from '../survival98/input.json' with {type:'json'};
import records from '../evidence101/records.json' with {type:'json'};
import {save} from './io.mjs';

export function edge(index,r){
 const d=index.get(r.id),{peers}=relatives(index,r);
 const parent=peers.find(a=>a[0]==='parent');
 if(parent&&cue(d)>=2)return {role:2,cue:cue(d),parent:ref(index.get(parent[1])),child:ref(d)};
 const child=peers.filter(a=>a[0]==='child').map(a=>index.get(a[1])).filter(v=>cue(v)>=2)
  .sort((a,b)=>cue(b)-cue(a)||a.filed-b.filed||a.id-b.id)[0];
 if(!child)return null;
 return {role:1,cue:cue(child),parent:ref(d),child:ref(child)};
}
export const partner=e=>e.role===1?e.child:e.parent;
export function seenAt(arrivals,version,t,limit,include=false){
 const times=arrivals.get(version)??[];
 let prev=ns(t);
 for(const stamp of times){
  assert.ok(stamp>=prev,'Non-chronological or ineligible counterpart');prev=stamp;
 }
 const first=times[0];
 return first!==undefined&&(include?first<=ns(limit):first<ns(limit))?String(first):null;
}
export function outcome(r,e,arrivals,index){
 const close=r.t+end(r.x[2]);
 const when=version=>seenAt(arrivals,version,r.t,close,true);
 const self=when(index.get(r.id).version),other=e?when(partner(e)[1]):null;
 const mask=e?Number(when(e.parent[1])!==null)+2*Number(when(e.child[1])!==null):null;
 return {self,other,mask,y:Number(self!==null)};
}
export function archive(arrivals,index=notes,pool=history){
 const rows=[],keys=new Set();
 const slot=(t,a)=>a===null?6:marks.filter(offset=>ns(t+offset)<=BigInt(a)).length-1;
 for(const r of pool.toSorted((a,b)=>a.t-b.t||index.get(a.id).filed-index.get(b.id).filed||a.id-b.id)){
  const e=edge(index,r);
  if(!e)continue;
  const key=e.role+'/'+e.parent[1];
  if(keys.has(key))continue;
  keys.add(key);
  const {self,other}=outcome(r,e,arrivals,index);
  assert.equal(self===null?null:String(BigInt(self)-ns(r.t)),r.self);
  rows.push({id:r.id,t:r.t,h:r.t+end(r.x[2]),e,self,other,code:[e.role,e.cue,slot(r.t,self),slot(r.t,other)]});
 }
 return rows;
}
export function inputs(train,index,r,arrivals,previous){
 const e=edge(index,r),skip=[];
 for(const [i,v] of train.entries()){
  assert.ok(v.h<r.t,'Open training window');
  if(e&&v.e.role===e.role&&[e.parent[1],e.child[1]].some(k=>k===v.e.parent[1]||k===v.e.child[1]))skip.push(i+1);
 }
 const {peers}=relatives(index,r);
 const steps=previous.filter(v=>v.id===r.id);
 assert.ok(steps.length&&steps.length<=marks.length);
 return steps.map((v,j)=>{
  const asOf=r.t+marks[j];
  assert.equal(v.j,j);assert.equal(v.asOf,asOf);
  assert.deepEqual(v.evidence.filing,ref(index.get(r.id)));
  assert.deepEqual(peers,v.evidence.context.peers);
  const other=e?seenAt(arrivals,partner(e)[1],r.t,asOf):null;
  const [ok,p,q]=v.answers[0];assert.equal(ok,1);
  const x=[e?.role??0,e?.cue??0,j,Number(other!==null),p,q,...skip];
  return {id:r.id,j,asOf,previous:v.key,other,x};
 });
}
export function frame(train,index,r,arrivals,previous){
 return {id:r.id,t:r.t,h:r.t+end(r.x[2]),e:edge(index,r),checks:inputs(train,index,r,arrivals,previous)};
}
export function extract(){
 const {arrivals,last}=source(),docs=[...notes.values()];
 for(const r of [...history,...old.fresh,...old.replay].filter(v=>v.t)){
  const current=features(notes.get(r.id),docs,arrivals,r.x[2],r.x[0]);
  assert.deepEqual(current,{id:r.id,t:r.t,x:r.x,peers:r.peers});
  assert.ok(last>ns(r.t+end(r.x[2])));
 }
 const train=archive(arrivals),group=k=>old[k].filter(r=>r.d>0).map(r=>frame(train,notes,r,arrivals,records));
 return {train,fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main){
 const data=extract();save('input',data);
 console.log('Eligible archived pairs by direction',[1,2].map(role=>data.train.filter(v=>v.e.role===role).length));
}
