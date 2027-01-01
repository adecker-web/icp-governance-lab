import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save} from './io.mjs';
import {ns,source} from '../stall89/data.mjs';
import {notes,ref,relatives} from '../evidence101/memory.mjs';
import {end} from '../survival98/model.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import range from '../interactions78/range.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import origins from '../survival98/input.json' with {type:'json'};
import paths from '../transfer105/paths.json' with {type:'json'};
import prior from '../transfer105/input.json' with {type:'json'};
import ledger from '../transfer105/records.json' with {type:'json'};

export function moves(seeds,writes){
 const state=new Map(seeds.map(r=>[r.key,r.state?.revision??'']));
 assert.deepEqual([...state.keys()].sort(),[...keys].sort());
 const stream=[];
 let last=0n;
 for(const w of writes){
  assert.ok(BigInt(w.ns)>=last);last=BigInt(w.ns);
  if(!state.has(w.key))continue;
  const a=state.get(w.key),b=w.state?.revision??'';
  if(w.state)assert.ok(b);
  if(a&&b&&a!==b)stream.push([w.ns,w.v,w.key,b]);
  state.set(w.key,b);
 }
 return {stream,seeds:[...state].map(([key,revision])=>({key,state:{revision}}))};
}
export function family(index,r){
 const d=index.get(r.id),peers=relatives(index,r).peers;
 return {subject:ref(d),children:r.x[1]===0?peers.filter(v=>v[0]==='child').map(v=>v.slice(1)):[]};
}
// Absorb only the first transition per key. Check for the subject BEFORE
// making any child evidence usable at an equal or later time.
export function signals(e,t,stream){
 const child=new Set(e.children.map(v=>v[1])),subject=e.subject[1];
 const events=stream.filter(([time,,,v])=>BigInt(time)>=ns(t)&&BigInt(time)<ns(t+43200)&&
  (v===subject||child.has(v)));
 let stop=ns(t+43200);
 for(const [time,,,v] of events)if(v===subject&&BigInt(time)<stop)stop=BigInt(time);
 const seen=new Set(),out=[];
 events.sort((a,b)=>Number(BigInt(a[0])-BigInt(b[0]))||a[1]-b[1]||(a[2]<b[2]?-1:a[2]>b[2]?1:0));
 for(const row of events){
  const [time,v,key,revision]=row,at=Number(BigInt(time)/ns(1))+1;
  if(ns(at)>=stop||!child.has(revision)||seen.has(key))continue;
  assert.ok(keys.includes(key)&&Number.isSafeInteger(v)&&v>0);
  seen.add(key);out.push({at,row});
 }
 return {out,stop};
}
function path(r,e){
 if(r.x[1]!==0)return [];
 const p=paths.find(v=>v.id===r.id);
 assert.equal(p.t,r.t);assert.deepEqual(e.children.map(v=>v[0]),p.children);
 assert.equal(p.training,history.includes(r));
 return p.stream;
}
export function frame(index,r,stream,upstream,until=r.t+43200){
 const {id,t}=r,e=family(index,r);
 const {out,stop}=signals(e,t,stream);
 const times=[...new Set([t,t+21600,...out.map(v=>v.at)])].sort((a,b)=>a-b);
 const checks=[];
 for(const asOf of times){
  const step=Number(asOf>=t+21600);
  if(ns(asOf)>=stop||asOf>until)break;
  const base=upstream.find(v=>v.id===id&&v.j===step);
  // Non-base histories have no archived child path. Their upstream
  // scheduled record already stops at the subject's first arrival.
  if(!base){assert.ok(r.x[1]!==0&&step===1);break}
  assert.equal(base.x[2],step);assert.equal(base.answer[0],1);
  const seen=out.filter(v=>v.at<=asOf).map(v=>v.row);
  checks.push({id,j:checks.length,asOf,step,previous:base.key,seen,x:[base.answer[1],e.children.length,seen.length]});
 }
 return {id,t,h:t+end(r.x[2]),e,checks};
}
export function build(){
 const train=history.map(r=>{
  const e=family(notes,r),{out}=signals(e,r.t,path(r,e));
  return {id:r.id,h:r.t+end(r.x[2]),code:[e.children.length,out.length,Number(r.self!==null)]};
 });
 const group=k=>prior[k].map(a=>{
  const r=origins[k].find(r=>r.id===a.id);
  assert.ok(train.every(v=>v.h<r.t));assert.equal(r.t,a.t);
  return frame(notes,r,path(r,family(notes,r)),ledger);
 });
 return {train,fresh:group('fresh'),replay:group('replay')};
}
export function seed(){
 const {last}=source(),read=name=>JSON.parse(readFileSync('build/78/'+name+'.json'));
 const {seeds}=moves(read('seeds').seeds,read('writes'));
 return {through:range.end,tail:String(last),seeds};
}
if(import.meta.main){
 if(process.argv.includes('--inputs')){
  const {extract}=await import('../transfer105/trace.mjs');
  assert.deepEqual(extract(),paths);
  save('seed',seed());
 }
 save('input',build());
}
