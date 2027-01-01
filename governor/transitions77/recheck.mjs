// Re-read historical keys separately by registry version. This is the same registry via another query.
import {registry} from './registry.mjs';
import {project,keyOf} from './history.mjs';
import {load,hash,save} from './io.mjs';
import assert from 'node:assert/strict';
import rows from './requests.json' with {type:'json'};
import prestate from './prestate.json' with {type:'json'};
const api=await registry(),lookup=new Map(rows.map(r=>[r.id,r])),checks=new Map();
function add(id,record){
 if(!record)return;
 const r=lookup.get(id),key=keyOf(r),index=[key,record.v].join('/');
 if(!checks.has(index))checks.set(index,[]);
 checks.get(index).push([r.kind,record]);
}
for(const [id,before] of prestate)if(id>145000)add(id,before);
for(const {id,after,near} of load('after')){
 add(id,after);
 for(const item of near){add(id,item.write);add(id,item.prior)}
}
const keys=[...checks.keys()].sort(),proof=[];
for(let i=0;i<keys.length;i+=5){
 const verified=await Promise.all(keys.slice(i,i+5).map(async index=>{
  const [key,v]=index.split('/'),record=await api.get(key,Number(v));
  for(const [kind,entry] of checks.get(index))assert.deepEqual(project(kind,record),entry);
  return [index,record.digest];
 }));
 proof.push(...verified);
 if(i%50===0)console.log(proof.length,'of',keys.length);
}
save('recheck',{queries:keys.length,comparisons:[...checks.values()].flat().length,sha256:hash(JSON.stringify(proof))});
