import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live} from './api.mjs';
import {grade,digest} from './grade.mjs';
import {save} from './io.mjs';
import {probes,recoveries} from './fixtures.mjs';
const read=name=>JSON.parse(readFileSync('replan83/'+name+'.json'));
const report=read('report'),{tests,checks}=grade(report.code,report.lock);
assert.deepEqual(tests,report);
const id=read('opening').id;
const expected={id,requests:report.requests,recoveries:report.recoveries,answers:report.answers,
 recoveryAnswers:report.recoveryAnswers,controls:probes.length+recoveries.length};
if(process.argv[2]==='--offline'){
 const {seen,...saved}=read('validation');assert.deepEqual(saved,expected);console.log('Reproduced saved validation',saved.requests,saved.recoveries);
}else{
 const lab=await live(id);
 async function test(method,rows,n){
  const batches=[],all=[];
  for(let i=0;i<rows.length;i+=n)batches.push(rows.slice(i,i+n));
  for(let i=0;i<batches.length;i+=4){
   const chunk=await Promise.all(batches.slice(i,i+4).map(async batch=>{
    for(let attempt=0;;attempt++){
     try{return await lab[method](batch)}catch(e){if(attempt===2||/disagrees/.test(e.message))throw e}
    }
   }));
   all.push(...chunk.flat());
   if(i%24===0)console.log(method,all.length,'of',rows.length);
  }
  return digest(all);
 }
 await test('advise',probes,24);await test('recover',recoveries,12);
 assert.equal(await test('advise',checks.x,32),report.answers);
 assert.equal(await test('recover',checks.r,16),report.recoveryAnswers);
 save('validation',{...expected,seen:lab.meta.seen});
}
