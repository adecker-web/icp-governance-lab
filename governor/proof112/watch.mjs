// Read-only observations. Keep samples separate from the sealed timing
// records and from the independently witnessed prospective evaluation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fingerprint} from '../experts90/forward.mjs';
import {sample as readEvents} from '../event106/watch.mjs';
import {unpack as previous} from '../counsel111/watch.mjs';
import {registry} from '../transitions77/registry.mjs';
import {live} from './api.mjs';
import {table} from './forward.mjs';
import {train,infer} from './train.mjs';
import {check} from './source.mjs';
import {forecast as previousForecast} from '../counsel111/watch.mjs';
import {digest} from '../bounded100/lock.mjs';
import basis from '../select88/basis.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
export function unpack(raw,id){
 const base=previous(raw,id),attest=raw.phase112;
 assert.equal(fingerprint(attest),raw.proof.attestDigest);
 const doc=raw.forecast.phase88;assert.equal(doc.id,id);
 assert.deepEqual(attest,table({id,hash:doc.source,version:doc.version},base.counsel));
 const lang=doc.values[0];
 assert.equal(base.verified.trace,digest([basis.root,doc.source,lang]));
 return {...base,attest,lang};
}
export function forecast(index,row,issued,scheduled,now,pool,score){
 const {record:old,decisionAt,until}=previousForecast(index,row,issued,scheduled,now,pool,score);
 const {id,t,h}=row,d=index.get(id);
 const e={hash:d.hash,trace:digest([basis.root,d.hash,score])};
 const checks=[check(old,decisionAt,until)];
 const record=infer(fixed,{id,t,h,e,checks})[0];
 return {record,decisionAt,until};
}
export async function sample(files,api,read){
 const values=[],cache=new Map();
 function get(id){if(!cache.has(id))cache.set(id,read(id));return cache.get(id)}
 const event=await readEvents(files,api,get,(...args)=>values.push(forecast(...args,get(args[1].id).lang)));
 const lab=await live(opening.id);
 if(values.length)await lab.predict(values.map(v=>v.record.x));
 const rows=values.map(({record,decisionAt,until},i)=>{
  const old=event.rows[i],a=record.answer;
  assert.equal(old.id,record.id);assert.equal(old.updatedBP,a[1]);
  return {id:record.id,record:record.key,decisionAt,until,deadlineBP:a[1],alternativeBP:a[2],
   originalBP:a[3],trigger:a[4],phase111BP:a[5],phase110BP:a[6],leftBP:a[7],rightBP:a[8],reversals:a[9],total:a[10],unstable:a[11],veto:a[12]};
 });
 return {...event,completedAt:Math.floor(Date.now()/1000),rows};
}
if(import.meta.main){
 const read=n=>JSON.parse(readFileSync('build/'+n+'.json'));
 assert.deepEqual(train(),fixed);
 const result=await sample(read('92/filings'),await registry(),id=>unpack(read('89/ledger/'+id),id));
 console.log('Phase 112 sample',JSON.stringify(result));
}
