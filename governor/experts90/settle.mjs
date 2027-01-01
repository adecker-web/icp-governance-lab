import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registry} from '../transitions77/registry.mjs';
import {history} from '../select88/settle.mjs';
import {cohort} from '../select88/forward.mjs';
import {reconcile} from '../stall89/settle.mjs';
import {predict} from '../stall89/forward.mjs';
import {summary,checks} from './grade.mjs';
import {resolve,fingerprint} from './forward.mjs';
import {save} from './io.mjs';
export function compare(docs,archive,source,now,infer=predict){
 const earlier=reconcile(docs,archive,source,now,infer);
 const ready=new Map(),missing=[];
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.expert){missing.push(doc.id);continue}
  assert.equal(pub.digest,fingerprint(pub.record));
  assert.equal(pub.expertDigest,fingerprint(pub.expert));
  const paths=resolve(doc,pub.record,pub.expert,source.arrivals.get(doc.version)??[]);
  ready.set(doc.id,paths);
 }
 const status={eligible:docs.length,witnessed:ready.size,missing,through:source.end,paired:earlier.summary,
  promote:false,voting:false,status:missing.length||earlier.summary.missed?'incomplete':'pending'};
 if(earlier.summary.mature!==20||ready.size!==20)return status;
 const rows=docs.map(({id},i)=>{
  const a=earlier.v88[i],b=earlier.v89[i];
  assert.ok(a.id===id&&b.id===id);
  const days=ready.get(id).map((row,d)=>{
   const estimates=b.days[d][0][0];
   assert.equal(estimates[3],row[0]);
   return [a.daily[d].p[2],estimates[2],...row];
  });
  return {id,days,deployed:a.adoption.y,y:a.daily.map(r=>r.y)};
 });
 const scores=summary(rows),failed=checks(scores,20);
 assert.equal(scores.daily.n,420);
 for(const [name,k] of [['phase88','phase88'],['stat89','recent'],['phase89','calibrated']]){
  assert.equal(scores.daily.results[name].loss,earlier.scores.daily.results[k].loss);
 }
 return {...status,status:failed.length?'reject':'awaiting independent review',failed,rows,scores,evidence:source.evidence};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const source=await history(read('78/seeds').seeds,read('78/writes'),await registry());
 const report=compare(cohort(read('88/new-files')),read('89/witnesses'),source,Math.floor(Date.now()/1000));
 console.log('Phase 90',report.status,report.witnessed,'of 20 issued,',report.paired.mature,'mature,',
  report.paired.missed,'missed,',report.missing.length,'missing extensions. Registry through',report.through);
 if(report.scores)save('prospective',report);
}
