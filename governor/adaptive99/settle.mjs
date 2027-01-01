import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../survival98/settle.mjs';
import {table,select} from './forward.mjs';
import {assess,summary,gates} from './grade.mjs';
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
  if(!pub.survival||!pub.adaptive||!pub.adaptiveDigest){missing.add(doc.id);continue}
  assert.equal(pub.adaptiveDigest,fingerprint(pub.adaptive));
  assert.deepEqual(pub.adaptive,table(doc,pub.survival));
  ready.set(doc.id,pub.adaptive);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.windows,420);assert.equal(before.length+status.early.length,20);
 const rows=before.map(r=>{
  const table=ready.get(r.id);
  const input={id:r.id,d:r.d,x:[...r.x,table.novel]};
  const pin=select(table,input);
  return {...assess(input,r,undefined,pin),t:r.t,peers:r.peers};
 });
 const result=summary(rows,20),failures=gates(result,20);
 for(const key of ['by','next'])assert.deepEqual(result.scores[key].slice(0,3),scores.scores[key].slice(1));
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 99',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
