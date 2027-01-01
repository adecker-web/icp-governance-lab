import assert from 'node:assert/strict';
import {load} from './io.mjs';
import {engineKey,subnetKey} from './wire.mjs';
import range from './range.json' with {type:'json'};
export const span=48*3600,ns=s=>BigInt(s)*1000000000n;
export const keyOf=r=>r.kind==='engine'?engineKey:subnetKey(r.args?.subnet_id);
export function project(kind,record){
 if(!record?.state)return null;
 const s=record.state;
 return {v:record.v,ns:record.ns,digest:record.digest,value:kind==='engine'?[s.old,s.next,s.fraction]:kind==='members'?s.members:s.revision};
}
export function history(){
 const seeds=load('seeds'),changes=load('writes'),all=new Map();
 assert.ok(seeds.every(r=>r.v<=range.start)&&changes.every(r=>r.v>range.start&&r.v<=range.end));
 assert.ok(new Set(seeds.map(r=>r.key)).size===seeds.length);
 for(const row of [...seeds,...changes]){
  if(!all.has(row.key))all.set(row.key,[]);
  const a=all.get(row.key),last=a.at(-1);
  assert.ok(!last||(last.v<row.v&&BigInt(last.ns)<=BigInt(row.ns)));
  a.push(row);
 }
 const through=changes.reduce((m,r)=>BigInt(r.ns)>m?BigInt(r.ns):m,0n);
 const stream=r=>all.get(keyOf(r))??[];
 function at(r,end=false){
  const instant=ns(r.filed+(end?span:0));
  assert.ok(instant>BigInt(seeds.find(s=>s.v===range.start).ns));
  if(end&&instant>=through)return null;
  const row=stream(r).findLast(w=>end?BigInt(w.ns)<=instant:BigInt(w.ns)<instant);
  return project(r.kind,row);
 }
 return {stream,at};
}
