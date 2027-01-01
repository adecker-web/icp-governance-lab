import assert from 'node:assert/strict';
import {source,ns,DAY} from '../stall89/data.mjs';
import {origin} from '../context94/evidence.mjs';
import {close} from '../select88/panel.mjs';
import {cue} from '../revise96/model.mjs';
import {lock} from '../compete97/lock.mjs';
import {save} from './io.mjs';
import {knots,end} from './model.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import context from '../context94/input.json' with {type:'json'};
import previous from '../compete97/lock.json' with {type:'json'};

export function features(doc,docs,events,d,p){
 const t=origin(doc);
 assert.equal(close(doc.filed)-t,end(d));
 const eligible=v=>!(events.get(v.version)??[]).some(n=>n<ns(t));
 assert.ok(eligible(doc));
 const peers=docs.filter(r=>r.version!==doc.version&&r.filed>=doc.filed-DAY&&r.filed<t&&
  (r.base===doc.version||doc.base&&(r.version===doc.base||r.base===doc.base))&&eligible(r));
 return {id:doc.id,t,x:[p,cue(doc),d,Number(peers.length>0)],peers:peers.map(r=>r.id)};
}
export function observed(r,docs,events){
 const doc=docs.get(r.id),finish=ns(close(doc.filed));
 const at=id=>{
  const v=docs.get(id),values=events.get(v.version)??[];
  assert.ok(values.every((a,i)=>a>ns(v.filed)&&a>=ns(r.t)&&(!i||a>=values[i-1])));
  return values.length&&values[0]<=finish?String(values[0]-ns(r.t)):null;
 };
 const self=at(r.id);
 let peer=null;
 for(const id of r.peers){
  const n=at(id);if(n!==null&&(peer===null||BigInt(n)<BigInt(peer)))peer=n;
 }
 const cause=self!==null&&(peer===null||BigInt(self)<=BigInt(peer))?1:peer!==null?2:0;
 return {id:r.id,self,peer,cause};
}
export function encode(r,event){
 const bins=knots(r.x[2]);
 const slot=a=>a===null?7:bins.slice(1,7).filter(t=>BigInt(a)>=ns(t)).length;
 return [r.id,r.x[1],r.x[3],slot(event.self),slot(event.peer),event.cause];
}
export function extract(){
 assert.deepEqual(lock(),previous);
 const {arrivals,last}=source(),docs=new Map(notes.list.map(r=>[r.id,r]));
 const feature=(id,p)=>{
  const doc=docs.get(id),t=origin(doc);
  assert.ok(ns(close(doc.filed))<last);
  const d=21-(close(doc.filed)-t-25200)/DAY;
  assert.ok(d===1||d===2);
  return features(doc,notes.list,arrivals,d,p);
 };
 const history=[],train=[];
 for(const [id,...rest] of context.train){
  const r=feature(id,0),event=observed(r,docs,arrivals);
  assert.equal(Number(event.self!==null),rest.at(-1));
  history.push({...r,...event});train.push(encode(r,event));
 }
 const stop=Math.max(...train.map(([id])=>close(docs.get(id).filed)));
 const data={train};
 for(const k of ['fresh','replay'])data[k]=context[k].map(({id,d})=>{
  const r=previous.rows.find(v=>v.id===id);
  assert.equal(r.d,d);assert.ok(docs.get(id).filed>stop);
  if(d<0){assert.ok(arrivals.get(docs.get(id).version)[0]<ns(origin(docs.get(id))));return {id,d}}
  const row=feature(id,r.delay[8]);assert.equal(row.x[2],d);
  return {...row,d};
 });
 return {data,history};
}
if(import.meta.main){
 const {data,history}=extract();save('input',data);save('training',history);
 console.log('Training releases',history.length,'with eligible peers',history.filter(r=>r.peers.length).length);
}
