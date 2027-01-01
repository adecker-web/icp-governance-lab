import assert from 'node:assert/strict';
import {refTable,gate,evidence} from './check.mjs';
import {safety} from '../retrieval75/audit.mjs';
import {route} from '../retrieval75/rank.mjs';
import old from '../retrieval75/safety.json' with {type:'json'};
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import {cases} from '../equivalence74/cases.mjs';
import {save} from './io.mjs';
const clear=Array(10).fill(0),key=refTable.findIndex(r=>r.length),text=refTable[key][0];
const bits=[false,true];
export function audit(){
 const counts=[0,0,0],vectors=3**10;
 let tests=0,altered=0,malformed=0;
 for(let n=0;n<vectors;n++){
  const v=clear.map((_,j)=>Math.floor(n/3**j)%3);
  for(const p of bits)for(const ok of bits)for(const u of bits){
   const before=route(v,p),after=gate(v,p,key,0,ok?text:'',u);
   const expected=v.includes(1)?1:v.includes(2)||p||!ok||u?2:0;
   assert.equal(after,expected);if(before)assert.equal(after,before);
   counts[after]++;tests++;
  }
 }
 assert.deepEqual(counts,[1,464200,8191]);
 for(const [i,row] of refTable.entries())for(const [j,ref] of row.entries()){
  assert.equal(gate(clear,false,i,j,ref,false),0);
  assert.ok(evidence(i,j).url.startsWith('https://github.com/dfinity/ic/blob/'));
  const parts=ref.split('|');assert.equal(parts.length,7);
  for(const k of parts.keys()){
   const edit=parts.slice();edit[k]+='x';
   assert.equal(gate(clear,false,i,j,edit.join('|'),false),2);
   altered++;
  }
  for(const [op,f,value] of [[(i+1)%refTable.length,j,ref],[i,j+1,ref],[i,j,'']]){
   assert.equal(gate(clear,false,op,f,value,false),2);altered++;
  }
 }
 for(const v of [null,[],[1,99],Array(10),[...clear,0],clear.slice(1),clear.map(()=>-1),clear.map(()=>3)]){
  for(const p of [true,false,undefined]){
   assert.notEqual(gate(v,p,key,0,text,false),0);malformed++;
  }
 }
 for(const q of [[undefined,key,0,text,false],[false,-1,0,text,false],[false,key,0,text,null],
  [false,key,1.2,text,false],[false,key,0,null,false],[false,key,0,{},false]]){
  assert.equal(gate(clear,...q),2);malformed++;
 }
 const earlier=safety(),{originalInputsOnLab,...local}=old;assert.deepEqual(earlier,local);
 return {vectors,tests,counts,altered,malformed,earlier};
}
if(import.meta.main){
 const report=audit(),lab=await live(opening.id);
 const inputs=cases.flatMap(r=>bits.flatMap(p=>bits.flatMap(ok=>bits.map(u=>[r.v,p,key,0,ok?text:'',u]))));
 for(let i=0;i<inputs.length;i+=100)await lab.gate(inputs.slice(i,i+100));
 save('safety',{...report,live:inputs.length});console.log(report.counts,report.altered,report.malformed,inputs.length);
}
