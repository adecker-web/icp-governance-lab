import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../revise96/settle.mjs';
import {panel} from '../context94/evidence.mjs';
import {inspect,follow} from './evidence.mjs';
import {signals,requests} from '../intent92/data.mjs';
import {code} from '../intent92/model.mjs';
import {elections} from '../forecast87/notes.mjs';
import {table,select} from './forward.mjs';
import {combine} from './lock.mjs';
import {earlyChecks,laterChecks,summary} from './grade.mjs';
import {save} from './io.mjs';

export function compare(files,archive,source,now,past,infer,fetch){
 const prior=original(files,archive,source,now,past,infer,fetch);
 const {scores,rows:before,failed,...status}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.context||!pub.revision||!pub.competition||!pub.competitionDigest){missing.add(doc.id);continue}
  assert.equal(pub.competitionDigest,fingerprint(pub.competition));
  assert.deepEqual(pub.competition,table(doc,pub.context,pub.revision));
  ready.set(doc.id,pub.competition);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 const historyRows=past.files.concat(files.rows);
 const all=elections(historyRows),index=requests(historyRows),events=new Map(past.arrivals);
 for(const [v,entries] of source.arrivals)events.set(v,[...(events.get(v)??[]),...entries]);
 const pool=panel(historyRows,past.seeds,past.writes.concat(source.evidence.changes));
 const rows=before.map((r,i)=>{
  const {id,active,d,y,evidence}=r,doc=docs[i];
  assert.equal(id,doc.id);
  if(d<0)return {...combine({id,d},r,null,null),active,y};
  const flags=signals(doc,evidence.t,all,index,events);
  const adoption=archive[id].adoption;
  assert.equal(adoption.at,d);assert.equal(flags[0],evidence.flags[0]);
  const shape=adoption.daily[d][code(flags)][2];
  const early=inspect(doc,pool),later=follow(doc,early,pool);
  assert.equal(early.t,evidence.t);assert.equal(!!early.targets.length,!!evidence.flags[4]);
  const seen=(events.get(doc.version)??[]).some(v=>BigInt(v)<BigInt(later.u)*1000000000n);
  assert.equal(seen,later.arrived);
  const x=[r.delay[6],r.x[1],Number(!!((r.x[2]&3)||r.x[4]||!r.x[3])),Number(early.links.length>0)];
  const state=later.state,answer=select(ready.get(id),evidence.flags,x,state);
  return {...combine({id,d,x,state},r,shape,answer),x,state,early,later,evidence,active,y};
 });
 const result=summary(rows),failures=[...earlyChecks(result,20),...laterChecks(result)];
 assert.equal(result.daily.n,420);
 for(const k of ['daily','active','inactive','delay'])
  assert.deepEqual(Object.values(result[k]?.results??{}).slice(0,7),Object.values(scores[k]?.results??{}));
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const seeds=read('78/seeds').seeds,writes=read('78/writes');
 const source=await history(seeds,writes,await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals,seeds,writes};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 97',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
