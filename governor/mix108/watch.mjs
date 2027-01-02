// Read-only observations. Keep samples separate from the sealed timing
// records and from the independently witnessed prospective evaluation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fingerprint} from '../experts90/forward.mjs';
import {sample as readEvents} from '../event106/watch.mjs';
import {unpack as previous} from '../timing107/watch.mjs';
import {registry} from '../transitions77/registry.mjs';
import {live} from './api.mjs';
import {table} from './forward.mjs';
import {train,infer} from './train.mjs';
import {frame,compact} from './source.mjs';
import {snapshot} from '../joint104/source.mjs';
import {frame as timingFrame} from '../timing107/source.mjs';
import {infer as timingInfer} from '../timing107/train.mjs';
import prior from '../timing107/lock.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
export function unpack(raw,id){
 const base=previous(raw,id),mixture=raw.phase108;
 assert.equal(fingerprint(mixture),raw.proof.mixtureDigest);
 const doc=raw.forecast.phase88;assert.equal(doc.id,id);
 assert.deepEqual(mixture,table({id,hash:doc.source,version:doc.version},base.timing));
 return {...base,mixture};
}
export function forecast(index,row,issued,scheduled,now,pool){
 const t=timingFrame(index,row,issued,scheduled);
 const fleet=compact(snapshot(pool.seeds,pool.writes,t.t));
 const f=frame(index,t,timingInfer(prior,t),fleet);
 const record=infer(fixed,f).at(-1),latest=f.checks.at(-1);
 assert.ok(latest.asOf<=now&&now<f.t+43200);
 return {record,decisionAt:latest.asOf,until:latest.until};
}
export async function sample(files,api,read){
 const values=[];
 const event=await readEvents(files,api,read,(...args)=>values.push(forecast(...args)));
 const lab=await live(opening.id);
 if(values.length)await lab.predict(values.map(v=>v.record.x));
 const rows=values.map(({record,decisionAt,until},i)=>{
  const old=event.rows[i],a=record.answer;
  assert.equal(old.id,record.id);assert.equal(old.updatedBP,a[1]);
  return {id:record.id,record:record.key,decisionAt,until,byTargetBP:a[2],
   deadlineBP:a[1],learnedBP:a[3],protected:!!a[4],fallback:!!a[11]};
 });
 return {...event,completedAt:Math.floor(Date.now()/1000),rows};
}
if(import.meta.main){
 const read=n=>JSON.parse(readFileSync('build/'+n+'.json'));
 assert.deepEqual(train(),fixed);
 const result=await sample(read('92/filings'),await registry(),id=>unpack(read('89/ledger/'+id),id));
 console.log('Phase 108 sample',JSON.stringify(result));
}
