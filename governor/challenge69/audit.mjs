// Query-only secondary reading. A replay earns no prospective credit.
import {board,calls} from '../integrated68/study.mjs';
import {digest} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
export async function reviewRecorded(lab){
 const records=new Map();
 const data=await board(async hash=>{
  ensure(/^[0-9a-f]{64}$/.test(hash));
  const response=await fetch(calls+hash+'.json',{cache:'no-store',redirect:'error'});
  ensure(response.ok);
  const bytes=new Uint8Array(await response.arrayBuffer());
  ensure(bytes.length<100000&&await digest(bytes)===hash);
  const d=JSON.parse(new TextDecoder().decode(bytes));
  records.set(hash,d);
  return d;
 });
 const matched=data.rows.filter(r=>r.timely),rows=[];
 for(let offset=0;offset<matched.length;offset+=32){
  const group=matched.slice(offset,offset+32);
  const inputs=group.map(r=>{
   const d=records.get(r.hash);
   // Pass no outcomes, proposal IDs, external claims or prior vote tallies.
   return {v:d.v,mode:3,rows:[],features:d.model.bits,line:d.facts.line};
  });
  const results=await lab.check(inputs);
  results.forEach((d,i)=>{
   ensure(group[i].call===d.earlier);
   rows.push({id:group[i].id,hash:group[i].hash,earlier:d.earlier,call:d.call,reason:d.reason});
  });
 }
 return {active:false,seen:data.seen,healthy:data.healthy,eligible:data.rows.length,rows};
}
if(import.meta.main)console.log(await reviewRecorded(await live(opening.id)));
