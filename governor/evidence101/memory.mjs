import assert from 'node:assert/strict';
import {marks,end} from '../survival98/model.mjs';
import {disputed,valid} from './model.mjs';
import docs from '../forecast87/notes.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import archive from '../adaptive99/input.json' with {type:'json'};
export const notes=new Map(docs.list.map(d=>[d.id,d]));
export const earlier=(delay,seconds)=>delay!==null&&BigInt(delay)<BigInt(seconds)*1000000000n;
export const linked=(a,b)=>[a.version,a.base].some(v=>v&&(b.version===v||b.base===v));
export const ref=d=>[d.id,d.version,d.base,d.filed,d.hash];
export function relatives(index,r){
 const doc=index.get(r.id);
 assert.ok(doc?.version&&doc.filed<r.t&&doc.hash&&Array.isArray(r.peers));
 assert.equal(new Set(r.peers).size,r.peers.length);
 assert.equal(Number(r.peers.length>0),r.x[3]);
 const peers=r.peers.map(id=>{
  const d=index.get(id);
  assert.ok(d&&id!==r.id&&d.filed<r.t&&d.filed>=doc.filed-86400&&linked(doc,d)&&doc.version!==d.version);
  const kind=d.version===doc.base?'parent':d.base===doc.version?'child':'sibling';
  return [kind,...ref(d)];
 });
 const has=k=>Number(peers.some(p=>p[0]===k));
 return {peers,role:has('parent')-has('child')};
}
export function retrieve(index,r,j,pool=history){
 const doc=index.get(r.id),{peers,role}=relatives(index,r);
 const candidates=[];
 for(const a of pool){
  const h=a.t+end(a.x[2]);
  if(h>=r.t||a.x[1]!==r.x[1]||earlier(a.self,marks[j]))continue;
  const prev=notes.get(a.id);
  if(linked(doc,prev))continue;
  const priority=2*Number(prev.text===doc.text)+Number(relatives(notes,a).role===role);
  candidates.push([priority,a.t,a.id,h,Number(a.self!==null),prev.hash]);
 }
 const memory=candidates.sort((a,b)=>b[0]-a[0]||b[1]-a[1]||b[2]-a[2]).slice(0,5);
 const vote=memory.length<2?0:Math.sign(memory.reduce((s,v)=>s+2*v[4]-1,0));
 return {peers,role,memory,vote,flag:Number(doc.counts[3]>0)};
}
export function packet(index,r,j,seen,pair,col){
 const context=retrieve(index,r,j);
 const {role,peers,vote,flag}=context;
 assert.ok(col.length===4&&pair.length===2&&(seen===0||seen===1)&&(!seen||peers.length));
 const x=[j,...pair,Math.min(...col),Math.max(...col),role+1,peers.length?2*seen:1,vote+1,flag];
 assert.ok(valid(x));return {x,context};
}
export function training(){
 const lessons=[],sources=[];
 for(const [id,j,c,l,s,y,z,...v] of archive.training.lessons){
  const r=history.find(q=>q.id===id);
  assert.equal(r.x[1],c);assert.equal(r.x[3],l);
  assert.equal(s,Number(earlier(r.peer,marks[j])));
  assert.equal(y,Number(r.self!==null));assert.equal(z,Number(earlier(r.self,marks[j]+86400)));
  assert.ok(!earlier(r.self,marks[j]));
  const cols=[0,1].map(k=>v.filter((_,i)=>i%2===k));
  const pair=cols.map(col=>Math.floor(col.reduce((a,b)=>a+b,0)/4));
  const {x,context}=packet(notes,r,j,s,pair,cols[0]);
  if(disputed(x)){lessons.push([y,...x]);sources.push([id,j,context.memory.map(row=>row[2])])}
 }
 return {n:archive.training.lessons.length,lessons,sources};
}
