import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live} from './api.mjs';
import {hash,save} from './io.mjs';
import {probes} from './fixtures.mjs';
import {packets} from './grade.mjs';
import {propose} from './model.mjs';
const report=JSON.parse(readFileSync('drafts82/report.json'));
const digest=x=>hash(JSON.stringify(x));
const rows=packets();
assert.equal(digest(rows),report.inputsDigest);
assert.equal(digest(rows.map(propose)),report.outputsDigest);
if(process.argv[2]==='--offline'){
 const check=JSON.parse(readFileSync('drafts82/validation.json'));
 assert.equal(check.digest,report.outputsDigest);
 assert.equal(check.samples,rows.length);
 assert.equal(check.controlled,probes.length);
 assert.equal(check.id,JSON.parse(readFileSync('drafts82/opening.json')).id);
 console.log('Verified saved replay',rows.length,check.digest);
}else{
 const {id}=JSON.parse(readFileSync('drafts82/opening.json'));
 const lab=await live(id),all=[],batches=[];
 await lab.propose(probes);
 for(let i=0;i<rows.length;i+=40)batches.push(rows.slice(i,i+40));
 for(let i=0;i<batches.length;i+=4){
  const chunk=await Promise.all(batches.slice(i,i+4).map(lab.propose));
  all.push(...chunk.flat());
  if(i%24===0)console.log('Compared',all.length,'of',rows.length);
 }
 assert.equal(digest(all),report.outputsDigest);
 const validation={id,seen:lab.seen,samples:all.length,controlled:probes.length,digest:digest(all)};
 console.log(validation);save('validation',validation);
}
