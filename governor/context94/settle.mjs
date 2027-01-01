import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../adoption93/settle.mjs';
import {panel,at,origin} from './evidence.mjs';
import {collect,table,select} from './forward.mjs';
import {combine} from './lock.mjs';
import {checks,summary} from './grade.mjs';
import {save} from './io.mjs';

// A later download cannot replace missing information at issue time.
export function verifySource(saved,current){
 assert.deepEqual([saved.id,saved.version,saved.base],[current.id,current.version,current.base]);
 for(const [i,pair] of saved.files.entries())for(const [j,h] of pair.entries()){
  if(!h)continue;
  assert.equal(h,current.files[i][j]);
  if(!i)assert.equal(saved.entry[j],current.entry[j]);
 }
 if(saved.packages)assert.deepEqual(saved.packages,current.packages);
}
export function compare(files,archive,source,now,past,infer,fetch=collect){
 const prior=original(files,archive,source,now,past,infer);
 const {scores,rows:before,failed,...status}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.adoption||!pub.context||!pub.contextDigest){missing.add(doc.id);continue}
  assert.equal(pub.contextDigest,fingerprint(pub.context));
  assert.deepEqual(pub.context,table(doc,pub.context.sample,pub.record,pub.expert,pub.trust,pub.intent,pub.adoption));
  ready.set(doc.id,pub.context);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 const refs=fetch(docs);assert.equal(refs.length,20);
 const pool=panel(past.files.concat(files.rows),past.seeds,past.writes.concat(source.evidence.changes));
 const rows=before.map((r,i)=>{
  const {id,active,delay,y}=r,item=ready.get(id),doc=docs[i];
  assert.equal(id,doc.id);verifySource(item.sample,refs[i]);
  const d=delay??-1;
  if(d<0)return {...combine({id,d},r,null),active,y};
  const evidence=at(doc,origin(doc),pool);
  assert.equal(evidence.flags[0],r.inputs[d][3]);
  const x=[...item.features,...evidence.flags,r.days[d][4][3]];
  const answer=select(item,x);
  return {...combine({id,d,x},r,answer),x,evidence,active,y};
 });
 const result=summary(rows),failures=checks(result,20);
 assert.equal(result.daily.n,420);
 for(const k of ['daily','active','inactive','delay'])
  assert.equal(result[k]?.results.adoption93.loss,scores[k]?.results.recent.loss);
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 94',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
