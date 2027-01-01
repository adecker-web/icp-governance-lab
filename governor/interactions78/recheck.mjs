// A second read of selected records by version using the same public IC registry.
import assert from 'node:assert/strict';
import {load,hash,save} from './io.mjs';
import {registry} from '../transitions77/registry.mjs';
import {keyOf,project} from '../transitions77/history.mjs';
import {index,before} from './grade.mjs';
const api=await registry(),records=load('observations'),events=load('events'),checks=new Map(),selected=[];
function add(r,f){
 if(!f)return;
 const key=keyOf(r)+'/'+f.v;
 if(!checks.has(key))checks.set(key,[]);
 checks.get(key).push([r.kind,f]);
}
for(const [i,[id,exec,failed,h,n]] of events.entries()){
 const r=index.get(id);
 if(r.kind==='guest'&&h>=0&&n.length===1&&i%25!==0)continue;
 selected.push(id);
 add(r,before.get(id));add(r,records[h]);
 for(const j of n)add(r,records[j]);
}
const keys=[...checks.keys()].sort(),proof=[];
for(let i=0;i<keys.length;i+=5){
 proof.push(...await Promise.all(keys.slice(i,i+5).map(async k=>{
  const [key,v]=k.split('/'),record=await api.get(key,Number(v));
  for(const [kind,entry] of checks.get(k))assert.deepEqual(project(kind,record),entry);
  return [k,record.digest];
 })));
 if(i%50===0)console.log(proof.length,'of',keys.length);
}
save('recheck',{selected,queries:keys.length,comparisons:[...checks.values()].flat().length,sha256:hash(JSON.stringify(proof))});
