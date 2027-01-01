import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live} from './api.mjs';
import {commit,grade,digest} from './bench.mjs';
import {save} from './io.mjs';
import {probes,recoveries} from './fixtures.mjs';
const read=name=>JSON.parse(readFileSync('world85/'+name+'.json'));
const report=read('report');
const {lock,inputs,tails}=commit(report.code);
assert.deepEqual(lock,read('lock'));assert.deepEqual(grade(lock,report.revision),report);
const id=read('opening').id;
const expected={id,cases:lock.cases.length,plans:inputs.length,continuations:tails.length,
 decisions:lock.plans,responses:lock.responses,controls:probes.length+recoveries.length};
if(process.argv[2]==='--offline'){
 const {seen,...saved}=read('validation');assert.deepEqual(saved,expected);console.log('Reproduced saved validation',saved.plans,saved.continuations);
}else{
 const lab=await live(id);
 async function test(method,rows,n){
  const batches=[],all=[];
  for(let i=0;i<rows.length;i+=n)batches.push(rows.slice(i,i+n));
  async function send(batch){
   for(let attempt=0;;attempt++){
    try{return await lab[method](batch)}catch(e){
     if(/disagrees/.test(e.message))throw e;
     if(attempt<2)continue;
     if(batch.length===1)throw e;
     const k=Math.ceil(batch.length/2);
     return [...await send(batch.slice(0,k)),...await send(batch.slice(k))];
    }
   }
  }
  for(let i=0;i<batches.length;i+=4){
   all.push(...(await Promise.all(batches.slice(i,i+4).map(send))).flat());
   if(i%24===0||i+4>=batches.length)console.log(method,all.length,'of',rows.length);
  }
  return all;
 }
 await test('advise',probes,16);await test('resume',recoveries,16);
 assert.equal(digest(await test('advise',inputs,20)),lock.plans);
 assert.equal(digest(await test('resume',tails,20)),lock.responses);
 save('validation',{...expected,seen:lab.meta.seen});
}
