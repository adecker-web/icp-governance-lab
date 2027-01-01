import assert from 'node:assert/strict';
import {extract} from '../paired102/source.mjs';
import {save} from './io.mjs';
import archive from '../paired102/input.json' with {type:'json'};
import saved from '../paired102/records.json' with {type:'json'};

const refs=e=>e?[...new Set([e.parent[1],e.parent[2],e.child[1],e.child[2]].filter(Boolean))].sort():[];
export function cluster(train){
 const entries=train.map(r=>{
  assert.ok(r.e.parent[1]&&r.e.child[1]&&r.e.parent[1]===r.e.child[2]);
  return {id:r.id,h:r.h,refs:refs(r.e),code:[0,r.e.role,r.e.cue,Number(r.self!==null)]};
 });
 // Number components by first appearance, after closing all indirect links.
 let n=0;
 for(const row of entries){
  if(row.code[0])continue;
  n++;
  const keys=new Set(row.refs);
  let changed=true;
  while(changed){
   changed=false;
   for(const v of entries)if(!v.code[0]&&v.refs.some(k=>keys.has(k))){
    v.code[0]=n;for(const k of v.refs)keys.add(k);
    changed=true;
   }
  }
 }
 assert.ok(n<=10);
 return entries;
}
export function frame(train,a,prior){
 const ids=refs(a.e),skip=new Set();
 for(const v of train){
  assert.ok(v.h<a.t,'Unresolved training label');
  if(ids.some(k=>v.refs.includes(k)))skip.add(v.code[0]);
 }
 assert.ok(a.checks.length&&a.checks.length<=6);
 const checks=a.checks.map((c,j)=>{
  const r=prior.find(q=>q.id===a.id&&q.j===j);
  assert.equal(c.id,a.id);assert.equal(c.j,j);
  assert.deepEqual(r.x,c.x);assert.equal(r.answer[0],1);
  const [role,cue,step,,p,q]=r.x;
  assert.equal(step,j);assert.equal(role,a.e?.role??0);assert.equal(cue,a.e?.cue??0);
  for(const index of c.x.slice(6))assert.ok(skip.has(train[index-1].code[0]));
  return {id:a.id,j,asOf:c.asOf,previous:r.key,x:[role,cue,j,p,q,...[...skip].sort((a,b)=>a-b)]};
 });
 return {id:a.id,t:a.t,h:a.h,e:a.e,checks};
}
export function build(){
 const train=cluster(archive.train);
 const group=k=>archive[k].map(r=>frame(train,r,saved));
 return {train,fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main){
 if(process.argv.includes('--inputs'))assert.deepEqual(extract(),archive);
 const data=build();save('input',data);
 console.log(data.train.length,'oriented lessons across',new Set(data.train.map(r=>r.code[0])).size,'families');
}
