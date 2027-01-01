import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {history} from '../select88/settle.mjs';
import {registry} from '../transitions77/registry.mjs';
import {source as archived} from '../stall89/data.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {compare as original} from '../intent92/settle.mjs';
import {table,select} from './forward.mjs';
import {checks,summary} from './grade.mjs';
import {save} from './io.mjs';

export function compare(files,archive,source,now,past,infer){
 const prior=original(files,archive,source,now,past,infer);
 const {scores,rows:before,failed,...status}=prior;
 const missing=new Set(prior.missing);
 const ready=new Map();
 for(const doc of cohort(files)){
  const pub=archive[doc.id];
  if(!pub)continue;
  if(!pub.intent||!pub.adoption||!pub.adoptionDigest){missing.add(doc.id);continue}
  assert.equal(pub.adoptionDigest,fingerprint(pub.adoption));
  assert.deepEqual(pub.adoption,table(pub.record,pub.expert,pub.trust,pub.intent));
  ready.set(doc.id,pub.adoption);
 }
 status.missing=[...missing];status.witnessed=ready.size;
 status.status=missing.size||prior.missed||prior.status==='incomplete'?'incomplete':'pending';
 if(!scores||ready.size!==20||!prior.closedFilings||missing.size)return status;
 const rows=before.map(r=>{
  const {id,active,delay,y}=r,pub=archive[id],item=ready.get(id),family=pub.record.phase89.family;
  const issue=[pub.record.phase89.adoption[3],...item.issue];
  const inputs=[];
  const days=r.days.map(([p,q],d)=>{
   const [day,f,s,c,b,a]=r.inputs[d];
   assert.equal(day,d);assert.equal(f,family);
   inputs.push([d,f,s,c,b,a,p[6],Number(!!q)]);
   return select(item,d,s,[c,b,a],p,q);
  });
  return {id,issue,days,inputs,y,active,delay,family};
 });
 const result=summary(rows),failures=checks(result,20);
 assert.equal(result.daily.n,420);
 for(const k of ['daily','active','inactive','waiting','delay'])
  assert.equal(result[k]?.results.intent92.loss,scores[k]?.results.intent.loss);
 return {...status,status:failures.length?'reject':'awaiting independent review',scores:result,rows,failed:failures};
}
if(import.meta.main){
 const read=x=>JSON.parse(readFileSync('build/'+x+'.json'));
 const source=await history(read('78/seeds').seeds,read('78/writes'),await registry());
 const past={files:read('87/public-filings'),arrivals:archived().arrivals};
 const result=compare(read('92/filings'),read('89/witnesses'),source,Math.floor(Date.now()/1000),past);
 console.log('Phase 93',result.status,result.witnessed,'of 20 issued,',result.mature,'earlier records mature,',
  result.missed,'missed,',result.missing.length,'missing extensions. Registry',result.registry,'proposals',result.proposals);
 if(result.scores)save('prospective',result);
}
