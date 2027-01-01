import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {ns} from '../stall89/data.mjs';
import {cue} from '../revise96/model.mjs';
import {notes,ref} from '../evidence101/memory.mjs';
import {end} from '../survival98/model.mjs';
import history from '../survival98/training.json' with {type:'json'};
import paths from '../transfer105/paths.json' with {type:'json'};
import scheduled from '../transfer105/records.json' with {type:'json'};
import prior from '../event106/input.json' with {type:'json'};
import ledger from '../event106/records.json' with {type:'json'};
import {build as previous} from '../event106/source.mjs';

export function gaps(rows){
 const time=rows.map(r=>Number(BigInt(r[0])/ns(1)));
 return time.slice(1).map((s,i)=>{
  const d=s-time[i];assert.ok(d>=0&&d<43200);return d;
 });
}
export function lessons(){
 return history.map((r,i)=>{
  const p=paths.find(v=>v.id===r.id),s=prior.train[i];
  assert.equal(s.id,r.id);assert.equal(s.h,r.t+end(r.x[2]));
  assert.equal(s.code[2],Number(r.self!==null));
  if(p)assert.ok(p.training&&p.t===r.t);
  const delay=r.self===null?0:Number(BigInt(r.self)/ns(1))+1;
  return {id:r.id,h:s.h,code:[r.x[1],delay,...s.code.slice(0,2),...gaps(p?.stream??[])]};
 });
}
export function frame(index,a,upstream,base){
 const {id,t,h,e}=a,doc=index.get(id),kind=cue(doc);
 assert.deepEqual(e.subject,ref(doc));assert.ok(prior.train.every(v=>v.h<t));
 const checks=a.checks.map((c,j)=>{
  const r=upstream.find(v=>v.id===id&&v.j===j);
  const old=base.find(v=>v.id===id&&v.j===c.step);
  assert.equal(old.key,c.previous);assert.equal(old.x[0],kind);
  assert.equal(c.id,id);assert.equal(c.j,j);assert.deepEqual(c.x,r.x);
  const [p,n,k]=c.x,elapsed=c.asOf-t;
  assert.equal(n,e.children.length);assert.equal(p,old.answer[1]);assert.equal(k,c.seen.length);
  assert.ok(c.seen.every(v=>BigInt(v[0])>=ns(t)&&BigInt(v[0])<ns(c.asOf)));
  const until=86400+c.step*21600;
  const x=[p,kind,elapsed,h-t,k,until,...gaps(c.seen)];
  return {id,j,asOf:c.asOf,step:c.step,previous:r.key,scheduled:old.key,q:old.answer[2],by:r.answer[1],x};
 });
 return {id,t,h,e,checks};
}
export function build(){
 const group=k=>prior[k].map(r=>frame(notes,r,ledger,scheduled));
 return {train:lessons(),fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main){
 assert.deepEqual(previous(),prior);
 if(process.argv.includes('--inputs')){
  const {extract}=await import('../transfer105/trace.mjs');
  assert.deepEqual(extract(),paths);
 }
 save('input',build());
}
