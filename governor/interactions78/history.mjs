import assert from 'node:assert/strict';
import {keyOf,project,span,ns} from '../transitions77/history.mjs';
import {load} from './io.mjs';
import range from './range.json' with {type:'json'};
export function history(){
 const {seeds}=load('seeds'),changes=load('writes'),index=new Map();
 assert.ok(seeds.every(r=>r.v<=range.start)&&changes.every(r=>r.v>range.start&&r.v<=range.end));
 assert.equal(new Set(seeds.map(r=>r.key)).size,seeds.length);
 for(const r of [...seeds,...changes]){
  if(!index.has(r.key))index.set(r.key,[]);
  const stream=index.get(r.key),p=stream.at(-1);
  assert.ok(!p||(p.v<r.v&&BigInt(p.ns)<=BigInt(r.ns)));
  stream.push(r);
 }
 const start=BigInt(changes[0].ns),end=BigInt(changes.at(-1).ns);
 const stream=r=>index.get(keyOf(r))??[];
 function at(r,horizon=false){
  const time=ns(r.filed+(horizon?span:0));
  assert.ok(start<time&&time<end);
  return project(r.kind,stream(r).findLast(w=>horizon?BigInt(w.ns)<=time:BigInt(w.ns)<time));
 }
 return {at,stream};
}
