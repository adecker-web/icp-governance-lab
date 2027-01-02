import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {elections} from '../forecast87/notes.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as previous} from '../timing107/settle.mjs';
import {table} from './forward.mjs';
import {frame,compact} from './source.mjs';
import {snapshot} from '../joint104/source.mjs';
import {assess} from './grade.mjs';
import {train,infer as predict} from './train.mjs';
import {save} from './io.mjs';
import {verify,live} from './api.mjs';
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const registered=train();

export function compare(files,archive,source,now,past,infer,fetch){
 assert.deepEqual(registered,fixed);
 const prior=previous(files,archive,source,now,past,infer,fetch);
 const {scores,rows,records:upstream,all:priorScores,groups,families,failed,frames:earlier,phase106,flips,without,...base}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.timing||!pub.mixture||!pub.mixtureDigest){missing.add(doc.id);continue}
  assert.equal(pub.mixtureDigest,fingerprint(pub.mixture));
  assert.deepEqual(pub.mixture,table(doc,pub.timing));
  ready.set(doc.id,pub.mixture);
 }
 const status={...base,missing:[...missing],witnessed:ready.size,promote:false,voting:false,
  status:missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending'};
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.windows,420);assert.equal(earlier.length+prior.early.length,20);
 const all=elections(past.files.concat(files.rows)),index=new Map(all.map(d=>[d.id,d]));
 const arrivals=new Map(past.arrivals);
 for(const [version,entries] of source.arrivals)arrivals.set(version,[...(arrivals.get(version)??[]),...entries]);
 const writes=past.writes.concat(source.evidence.changes);
 const frames=earlier.map(a=>frame(index,a,upstream,compact(snapshot(past.seeds,writes,a.t))));
 const records=frames.flatMap(f=>predict(fixed,f));
 const result=assess(index,arrivals,frames,records,upstream);
 return {...status,...result,scores:{...result.all,windows:420},frames,records,phase107:prior.status};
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
   assert.deepEqual(await lab.predict(batch.map(r=>r.x)),batch.map(r=>r.answer));
  }
  save('prospective',result);
 }
 console.log('Phase 108',result.status,result.witnessed,'of 20 issued,',result.missed,'missed,',
  result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
}
