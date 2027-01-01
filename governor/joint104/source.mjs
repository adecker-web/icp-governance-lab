import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ns,DAY,source} from '../stall89/data.mjs';
import {marks,end} from '../survival98/model.mjs';
import {extract as original} from '../survival98/data.mjs';
import {notes,ref} from '../evidence101/memory.mjs';
import {cue} from '../revise96/model.mjs';
import {save} from './io.mjs';
import history from '../survival98/training.json' with {type:'json'};
import origins from '../survival98/input.json' with {type:'json'};
import archive from '../direction103/input.json' with {type:'json'};
import saved from '../direction103/records.json' with {type:'json'};

export function lesson(r){
 const t=r.t,h=t+end(r.x[2]);
 const delay=r.self===null?null:BigInt(r.self);
 assert.ok(delay===null||(delay>=0n&&delay<=ns(h-t)));
 // 0 absent, 1 later, 2 next day, 3 already deployed.
 const states=marks.map(v=>delay===null?0:delay<ns(v)?3:delay<ns(v+DAY)?2:1);
 return {id:r.id,t,h,code:[r.x[1],r.x[3],...states]};
}
export const label=d=>d.text.match(/^GuestOS (.+?) changes\./i)?.[1]?.trim().toLowerCase()??'';
export function target(a,index){
 const d=index.get(a.id);
 if(d.kind!==1||!d.base||a.e?.role!==1||a.e.cue!==3)return null;
 const c=index.get(a.e.child[0]);
 assert.deepEqual(ref(d),a.e.parent);assert.deepEqual(ref(c),a.e.child);
 assert.ok(c.base===d.version&&d.filed<a.t&&c.filed<a.t&&cue(c)===3);
 if(!label(c))return null;
 return {d,c};
}
export function snapshot(seeds,writes,t){
 const state=new Map(seeds.map(v=>[v.key,v.state?.revision??'']));
 assert.equal(state.size,47);
 let last=0n;
 for(const w of writes){
  const stamp=BigInt(w.ns);
  assert.ok(stamp>=last);
  if(stamp>=ns(t))break;
  if(state.has(w.key))state.set(w.key,w.state?.revision??'');
  last=stamp;
 }
 return [...state].sort(([u],[v])=>u<v?-1:u>v?1:0);
}
export function continuity(a,index,fleet){
 const pair=target(a,index);
 if(!pair){assert.equal(fleet,undefined);return null}
 const {d,c}=pair;
 assert.equal(fleet.length,47);assert.equal(new Set(fleet.map(v=>v[0])).size,47);
 const versions=[...index.values()].filter(v=>v.filed<d.filed-DAY&&v.base===d.base&&v.version!==d.base&&
  v.version!==d.version&&cue(v)===3&&label(v)===label(c));
 const keys=new Set(versions.map(v=>v.version));
 const active=fleet.filter(([,v])=>keys.has(v)),base=fleet.filter(([,v])=>v===d.base);
 return {at:a.t,label:label(c),matches:versions.map(ref),active,base};
}
export function frame(index,a,prior,origin,fleet){
 assert.equal(origin.id,a.id);assert.equal(origin.t,a.t);
 const [ ,kind,d,peer]=origin.x;
 assert.equal(kind,cue(index.get(a.id)));assert.equal(a.h,a.t+end(d));
 assert.ok(history.every(v=>v.t+end(v.x[2])<a.t));
 const evidence=continuity(a,index,fleet);
 const checks=a.checks.map((c,j)=>{
  const r=prior.find(x=>x.id===a.id&&x.j===j);
  assert.equal(c.id,a.id);assert.equal(c.j,j);assert.equal(c.asOf,a.t+marks[j]);
  assert.deepEqual(r.x,c.x);assert.equal(r.answer[0],1);
  const x=[kind,peer,j,r.answer[1],r.answer[2],evidence?.active.length??0,evidence?.base.length??0];
  return {id:a.id,j,asOf:c.asOf,previous:r.key,x};
 });
 return {id:a.id,t:a.t,h:a.h,e:{pair:a.e,rollout:evidence},checks};
}
export function build(fleet=JSON.parse(readFileSync('joint104/fleet.json'))){
 const group=k=>archive[k].map(a=>frame(notes,a,saved,origins[k].find(v=>v.id===a.id),fleet[a.id]));
 return {train:history.map(lesson),fresh:group('fresh'),replay:group('replay')};
}
export function extract(){
 source();
 assert.deepEqual(original(),{data:origins,history});
 const read=k=>JSON.parse(readFileSync('build/78/'+k+'.json'));
 const {seeds}=read('seeds'),writes=read('writes'),fleet={};
 for(const f of [...archive.fresh,...archive.replay])if(target(f,notes))fleet[f.id]=snapshot(seeds,writes,f.t);
 return fleet;
}
if(import.meta.main){
 const fleet=process.argv.includes('--inputs')?extract():JSON.parse(readFileSync('joint104/fleet.json'));
 save('fleet',fleet);save('input',build(fleet));
}
