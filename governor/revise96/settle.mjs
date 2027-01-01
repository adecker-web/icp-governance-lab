import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../calibrate95/settle.mjs';
import {cue} from './model.mjs';
import {signals,requests} from '../intent92/data.mjs';
import {code} from '../intent92/model.mjs';
import {elections} from '../forecast87/notes.mjs';
import {table,select} from './forward.mjs';
import {combine} from './lock.mjs';
import {checks,summary} from './grade.mjs';
import {save} from './io.mjs';

export function compare(files,archive,source,now,past,infer,fetch){
 const prior=original(files,archive,source,now,past,infer,fetch);
 const {scores,rows:before,failed,...status}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.context||!pub.calibration||!pub.revision||!pub.revisionDigest){missing.add(doc.id);continue}
  assert.equal(pub.revisionDigest,fingerprint(pub.revision));
  assert.deepEqual(pub.revision,table(doc,pub.context,pub.calibration));
  ready.set(doc.id,pub.revision);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 const historyRows=past.files.concat(files.rows);
 const all=elections(historyRows),index=requests(historyRows),events=new Map(past.arrivals);
 for(const [v,entries] of source.arrivals)events.set(v,[...(events.get(v)??[]),...entries]);
 const rows=before.map((r,i)=>{
  const {id,active,d,y,evidence}=r,doc=docs[i];
  assert.equal(id,doc.id);
  if(d<0)return {...combine({id,d},r,null,null),active,y};
  const flags=signals(doc,evidence.t,all,index,events);
  const adoption=archive[id].adoption;
  assert.equal(adoption.at,d);assert.equal(flags[0],evidence.flags[0]);
  const shape=adoption.daily[d][code(flags)][2];
  const x=[r.delay[2],cue(doc),r.x[5]&15,r.x[6],evidence.flags[4]];
  const answer=select(ready.get(id),evidence.flags,x);
  return {...combine({id,d,x},r,shape,answer),x,evidence,active,y};
 });
 const result=summary(rows),failures=checks(result,20);
 assert.equal(result.daily.n,420);
 for(const k of ['daily','active','inactive','delay'])
  assert.deepEqual(Object.values(result[k]?.results??{}).slice(0,5),Object.values(scores[k]?.results??{}));
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 96',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
