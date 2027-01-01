// Isolate the simulated witness. A search can ask about one alternate
// state at a time. The witness has no grading API or text access.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
export function witness(file){
 const records=JSON.parse(read(file));
 return (id,target,budget)=>{
  assert.ok(Object.hasOwn(records,id));
  const seen=new Set();
  return q=>{
   assert.ok(Number.isInteger(q)&&q>=0&&q<6&&q!==target&&!seen.has(q)&&seen.size<budget);
   seen.add(q);
   const result=records[id][q];
   assert.ok([0,1,2].includes(result));
   return result;
  };
 };
}
