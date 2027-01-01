import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {elections} from '../forecast87/notes.mjs';
import {features,observed} from '../survival98/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as previous} from '../bounded100/settle.mjs';
import {table} from './forward.mjs';
import {group} from './records.mjs';
import {assess} from './grade.mjs';
import {train} from './train.mjs';
import {save} from './io.mjs';
import {verify,live} from './api.mjs';
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const registered=train();

export function compare(files,archive,source,now,past,infer,fetch){
 assert.deepEqual(registered,fixed);
 const prior=previous(files,archive,source,now,past,infer,fetch);
 const {scores,rows,failed,settled,peakRisk,peakOpen,evidence,...base}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.bounded||!pub.verified||!pub.verifiedDigest){missing.add(doc.id);continue}
  assert.equal(pub.verifiedDigest,fingerprint(pub.verified));
  assert.deepEqual(pub.verified,table(doc,pub.bounded,pub.record.phase88));
  ready.set(doc.id,pub.verified);
 }
 const status={...base,missing:[...missing],witnessed:ready.size,promote:false,voting:false,
  status:missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending'};
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.windows,420);assert.equal(rows.length+prior.early.length,20);
 const all=elections(past.files.concat(files.rows)),index=new Map(all.map(d=>[d.id,d]));
 const arrivals=new Map(past.arrivals);
 for(const [version,entries] of source.arrivals)arrivals.set(version,[...(arrivals.get(version)??[]),...entries]);
 const records=rows.flatMap(a=>{
  const origin=features(index.get(a.id),all,arrivals,a.x[2],a.x[0]);
  const event=observed(origin,index,arrivals),bound=ready.get(a.id);
  assert.equal(event.self,a.self);assert.equal(event.peer,a.peer);
  return group(fixed,index,origin,a,bound.trace,fingerprint(bound));
 });
 const result=assess(index,rows,records);
 if(rows.length)assert.ok(Math.abs(scores.scores[0][3]-result.all.scores[1].by)<1e-12);
 return {...status,...result,scores:{...result.all,windows:420},records,phase100:prior.status};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 await verify(opening);
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 if(result.scores){
  const lab=await live(opening.id);
  for(let j=0;j<result.records.length;j+=32){
   const batch=result.records.slice(j,j+32);
   assert.deepEqual(await lab.predict(batch.map(r=>r.x)),batch.map(r=>r.answers[0]));
  }
  save('prospective',result);
 }
 console.log('Phase 101',result.status,result.witnessed,'of 20 issued,',result.missed,'missed,',
  result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
}
