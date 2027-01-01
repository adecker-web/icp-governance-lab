// Read-only observations. Keep samples separate from the sealed timing
// records and from the independently witnessed prospective evaluation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fingerprint} from '../experts90/forward.mjs';
import {sample as readEvents,unpack as previous} from '../event106/watch.mjs';
import {registry} from '../transitions77/registry.mjs';
import {live} from './api.mjs';
import {table} from './forward.mjs';
import {train,infer} from './train.mjs';
import {frame} from './source.mjs';
import {query,predict} from './model.mjs';
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
export function unpack(raw,id){
 const base=previous(raw,id),timing=raw.phase107;
 assert.equal(fingerprint(timing),raw.proof.timingDigest);
 const doc=raw.forecast.phase88;assert.equal(doc.id,id);
 assert.deepEqual(timing,table({id,hash:doc.source,version:doc.version},base.event));
 return {...base,timing};
}
export function forecast(index,row,issued,scheduled,now){
 const f=frame(index,row,issued,scheduled),record=infer(fixed,f).at(-1);
 assert.ok(f.checks.at(-1).asOf<=now&&now<f.t+43200);
 const input=query(record.x,now-f.t,86400);
 const result=predict(fixed.model,input);
 assert.equal(result[0],1);
 return {record,input,result};
}
export async function sample(files,api,read){
 const values=[];
 const event=await readEvents(files,api,read,(...args)=>values.push(forecast(...args)));
 const lab=await live(opening.id);
 if(values.length)await lab.predict(values.map(v=>v.input));
 const rows=values.map(({record,input,result},i)=>{
  const old=event.rows[i],t=event.sampledAt-input[2];
  assert.equal(old.id,record.id);assert.equal(old.updatedBP,result[5]);
  return {id:record.id,record:record.key,origin:t,until:t+86400,byFirstDayBP:result[2],
   deadlineBP:result[1],priorDeadlineBP:result[5],switches:input[4],groups:result[3]};
 });
 return {...event,completedAt:Math.floor(Date.now()/1000),rows};
}
if(import.meta.main){
 const read=n=>JSON.parse(readFileSync('build/'+n+'.json'));
 assert.deepEqual(train(),fixed);
 const result=await sample(read('92/filings'),await registry(),id=>unpack(read('89/ledger/'+id),id));
 console.log('Phase 107 sample',JSON.stringify(result));
}
