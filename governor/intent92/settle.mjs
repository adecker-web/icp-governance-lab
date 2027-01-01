import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {first,close} from '../select88/panel.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {elections} from '../forecast87/notes.mjs';
import {DAY,source as archived} from '../stall89/data.mjs';
import {evidence} from '../experts90/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../trust91/settle.mjs';
import {signals,requests} from './data.mjs';
import {table,select} from './forward.mjs';
import {checks,summary} from './grade.mjs';
import {save,hash} from './io.mjs';

export function validate(files){
 const {lo,hi,times,tail,rows}=files;
 assert.ok(lo===145779&&Number.isSafeInteger(hi)&&hi>=lo-1);
 assert.equal(times.length,hi-lo+1);
 assert.ok(Number.isSafeInteger(tail)&&(!times.length||times.at(-1)===tail));
 assert.ok(times.every((t,i)=>Number.isSafeInteger(t)&&t>0&&(!i||t>=times[i-1])));
 let prev=lo-1;
 for(const [id,t,k] of rows){
  assert.ok(Number.isSafeInteger(id)&&id>prev&&id<=hi&&t===times[id-lo]&&['elect','deploy'].includes(k));
  prev=id;
 }
}
export function compare(files,archive,source,now,past,infer){
 validate(files);
 const docs=cohort(files);
 const prior=original(docs,archive,source,now,infer);
 const missing=[],ready=new Map();
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.trust||!pub.intent||!pub.intentDigest){missing.push(doc.id);continue}
  assert.equal(pub.intentDigest,fingerprint(pub.intent));
  assert.deepEqual(pub.intent,table(pub.record,pub.expert,pub.trust));
  ready.set(doc.id,pub.intent);
 }
 const complete=docs.length===20&&docs.every(d=>close(d.filed)<files.tail);
 const status={eligible:docs.length,witnessed:ready.size,mature:prior.mature,missed:prior.missed,missing,
  registry:source.end,proposals:files.hi,closedFilings:complete,promote:false,voting:false,
  status:prior.missed||missing.length||prior.status==='incomplete'?'incomplete':'pending'};
 if(!prior.scores||ready.size!==20||!complete)return status;
 const historyRows=past.files.concat(files.rows);
 const all=elections(historyRows),index=requests(historyRows),events=new Map(past.arrivals);
 for(const [v,entries] of source.arrivals)events.set(v,[...(events.get(v)??[]),...entries]);
 const rows=prior.rows.map((row,i)=>{
  const doc=docs[i],pub=archive[doc.id],item=ready.get(doc.id),inputs=[];
  assert.equal(doc.id,row.id);
  let delay=null;
  const days=row.days.map((p,d)=>{
   const t=first(doc.filed)+d*DAY;
   const s=evidence(doc.filed,events.get(doc.version)??[],d)[2];
   assert.equal(s,row.stages[d]);
   const flags=signals(doc,t,all,index,events);
   const ask=s===1&&d===item.at;
   const q=ask?pub.record.phase89.paths[d][1][2][2]:10001;
   if(ask)delay=d;
   inputs.push([d,pub.record.phase89.family,s,...flags,p[9],q]);
   const [daily,late]=select(item,d,s,flags,p[9],q);
   return [[p[0],p[1],p[3],p[6],...daily],...(late?[late]:[])];
  });
  return {id:doc.id,days,inputs,y:row.y,active:row.deployed,delay};
 });
 const scores=summary(rows),failed=checks(scores,20);
 assert.equal(scores.daily.n,420);
 assert.equal(scores.daily.results.guarded91.loss,prior.scores.daily.results.guarded.loss);
 return {...status,status:failed.length?'reject':'awaiting independent review',scores,rows,failed,
  files:hash(JSON.stringify(files)),evidence:source.evidence};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const source=await history(read('78/seeds').seeds,read('78/writes'),await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 92',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
