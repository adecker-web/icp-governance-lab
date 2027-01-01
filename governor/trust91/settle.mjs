import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registry} from '../transitions77/registry.mjs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {fingerprint,selectPath} from '../experts90/forward.mjs';
import {compare as original} from '../experts90/settle.mjs';
import {evidence} from '../experts90/data.mjs';
import {checks,summary} from './grade.mjs';
import {sidecar} from './forward.mjs';
import {save} from './io.mjs';
export function compare(docs,archive,source,now,infer){
 const earlier=original(docs,archive,source,now,infer);
 const missing=[],ready=new Map();
 for(const doc of docs){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.expert||!pub.trust||!pub.trustDigest){missing.push(doc.id);continue}
  assert.equal(pub.trustDigest,fingerprint(pub.trust));
  assert.deepEqual(pub.trust,sidecar(pub.expert));
  ready.set(doc.id,pub.trust);
 }
 const partial=missing.length||earlier.paired.missed;
 const base={status:partial?'incomplete':'pending',eligible:docs.length,witnessed:ready.size,
  mature:earlier.paired.mature,missed:earlier.paired.missed,missing,through:source.end,promote:false,voting:false};
 if(!earlier.scores||ready.size!==20)return base;
 const rows=earlier.rows.map((r,i)=>{
  const doc=docs[i],item=ready.get(r.id),stages=[];
  assert.equal(doc.id,r.id);
  const days=r.days.map((p,d)=>{
   const x=evidence(doc.filed,source.arrivals.get(doc.version)??[],d);
   stages.push(x[2]);
   return [...p.slice(0,6),p[8],...selectPath(item,x)];
  });
  return {...r,days,stages};
 });
 const scores=summary(rows),failed=checks(scores,20);
 assert.equal(scores.daily.n,420);
 assert.equal(scores.daily.results.phase90.loss,earlier.scores.daily.results.adaptive.loss);
 return {...base,status:failed.length?'reject':'awaiting independent review',rows,scores,failed,evidence:source.evidence};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const source=await history(read('78/seeds').seeds,read('78/writes'),await registry());
 const result=compare(cohort(read('88/new-files')),read('89/witnesses'),source,Math.floor(Date.now()/1000));
 console.log('Phase 91',result.status,result.witnessed,'of 20 issued,',result.mature,'originals mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry through',result.through);
 if(result.scores)save('prospective',result);
}
