import {registry} from '../transitions77/registry.mjs';
import {keyOf} from '../transitions77/history.mjs';
import range from './range.json' with {type:'json'};
import {load,save} from './io.mjs';
import assert from 'node:assert/strict';
const api=await registry();
if(process.argv[2]==='seeds'){
 const keys=[...new Set(load('requests').map(keyOf))].sort(),seeds=[],unknown=[];
 for(let i=0;i<keys.length;i+=5){
  const part=await Promise.all(keys.slice(i,i+5).map(async k=>{
   try{return await api.get(k,range.start)}
   catch(e){if(!e.message.includes('Untimed registry value'))throw e;unknown.push(k);return null}
  }));
  seeds.push(...part.filter(Boolean));
 }
 save('seeds',{seeds,unknown:unknown.sort()});
}else{
 const writes=[];
 for(let v=range.start;v<range.end;){
  const b=await api.page(v,range.end);
  assert.ok(b.last>v&&b.last<=range.end);
  writes.push(...b.writes);v=b.last;
  console.log('Through version',v,'retained writes',writes.length);
 }
 writes.sort((a,b)=>a.v-b.v||a.key.localeCompare(b.key,'en'));
 save('writes',writes);
}
