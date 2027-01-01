import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../adaptive99/settle.mjs';
import {table,select} from './forward.mjs';
import {compareRows,gates} from './grade.mjs';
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
  if(!pub.adaptive||!pub.bounded||!pub.boundedDigest){missing.add(doc.id);continue}
  assert.equal(pub.boundedDigest,fingerprint(pub.bounded));
  assert.deepEqual(pub.bounded,table(doc,pub.adaptive));
  ready.set(doc.id,pub.bounded);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.windows,420);assert.equal(before.length+status.early.length,20);
 for(const r of before)select(ready.get(r.id),r);
 const {all,rows,...details}=compareRows(before,20),failures=gates(all,20);
 if(!details.evidence.crossed)failures.push('below 20');
 for(const [k,key] of ['by','next'].entries())for(const i of [0,1]){
  if(all.n)assert.ok(Math.abs(all.scores[k][i]-scores.scores[key][4+i])<1e-12);
 }
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:all,rows,...details,failed:failures,
  promote:false,voting:false};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 100',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
