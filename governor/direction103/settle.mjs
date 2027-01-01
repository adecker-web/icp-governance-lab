import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {elections} from '../forecast87/notes.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as previous} from '../paired102/settle.mjs';
import {table} from './forward.mjs';
import data from './input.json' with {type:'json'};
import {frame} from './source.mjs';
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
 const {scores,rows,records:upstream,all:priorScores,groups,families,failed,frames:earlier,phase101,timing,timingSupported,...base}=prior;
 const missing=new Set(prior.missing),ready=new Map(),docs=cohort(files);
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.paired||!pub.directional||!pub.directionalDigest){missing.add(doc.id);continue}
  assert.equal(pub.directionalDigest,fingerprint(pub.directional));
  assert.deepEqual(pub.directional,table(doc,pub.paired));
  ready.set(doc.id,pub.directional);
 }
 const status={...base,missing:[...missing],witnessed:ready.size,promote:false,voting:false,
  status:missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending'};
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 assert.equal(scores.windows,420);assert.equal(rows.length+prior.early.length,20);
 const all=elections(past.files.concat(files.rows)),index=new Map(all.map(d=>[d.id,d]));
 const frames=earlier.map(a=>frame(data.train,a,upstream));
 const records=frames.flatMap(f=>predict(fixed,f));
 const result=assess(index,frames,records,rows);
 for(const [a,b] of [[0,0],[1,1],[4,2]])assert.equal(scores.scores[a].by,result.all.scores[b].by);
 return {...status,...result,scores:{...result.all,windows:420},frames,records,phase102:prior.status};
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
 console.log('Phase 103',result.status,result.witnessed,'of 20 issued,',result.missed,'missed,',
  result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
}
