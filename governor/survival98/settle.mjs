import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../compete97/settle.mjs';
import {elections} from '../forecast87/notes.mjs';
import {table,select} from './forward.mjs';
import {features,observed} from './data.mjs';
import {assess,summary,checks,competition} from './grade.mjs';
import {lock} from './lock.mjs';
import fixed from './lock.json' with {type:'json'};
import {save} from './io.mjs';

export function compare(files,archive,source,now,past,infer,fetch){
 assert.deepEqual(lock(),fixed);
 const prior=original(files,archive,source,now,past,infer,fetch);
 const {scores,rows:before,failed,...status}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.competition||!pub.survival||!pub.survivalDigest){missing.add(doc.id);continue}
  assert.equal(pub.survivalDigest,fingerprint(pub.survival));
  assert.deepEqual(pub.survival,table(doc,pub.competition));
  ready.set(doc.id,pub.survival);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.daily.n,420);assert.equal(before.length,20);
 const all=elections(past.files.concat(files.rows)),index=new Map(all.map(r=>[r.id,r]));
 const events=new Map(past.arrivals);
 for(const [v,entries] of source.arrivals)events.set(v,[...(events.get(v)??[]),...entries]);
 const rows=[],early=[];
 for(const [i,r] of before.entries()){
  const doc=docs[i];assert.equal(doc.id,r.id);
  if(r.d<0){early.push(r.id);continue}
  const item={...features(doc,all,events,r.d,r.delay[8]),d:r.d};
  assert.equal(item.t,r.evidence.t);
  select(ready.get(r.id),item);
  const event=observed(item,index,events);
  assert.equal(Number(event.self!==null),r.active);
  rows.push({...assess(item,event,r.answer[1][0]),t:item.t,peers:item.peers});
 }
 const result=summary(rows,20),failures=[...checks(result,20),...competition(result)];
 return {...status,status:failures.length?'reject':'awaiting independent review',early,scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 98',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
