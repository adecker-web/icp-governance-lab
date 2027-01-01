import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live} from './api.mjs';
import {grade,digest} from './grade.mjs';
import {save} from './io.mjs';
import {requests,paths} from './fixtures.mjs';
import lock from './lock.json' with {type:'json'};
import history from './history.json' with {type:'json'};
const read=name=>JSON.parse(readFileSync('causal84/'+name+'.json'));
const report=read('report');assert.deepEqual(grade(),report);
const id=read('opening').id;
const expected={id,requests:report.requests,histories:report.histories,answers:report.answers,
 forecasts:report.forecasts,controls:requests.length+paths.length+31};
if(process.argv[2]==='--offline'){
 const {seen,...saved}=read('validation');assert.deepEqual(saved,expected);console.log('Reproduced saved validation',saved.requests,saved.histories);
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
 await test('review',requests,24);await test('effects',paths,12);
 await lab.predict(Array.from({length:31},(_,i)=>i));
 const pred=await test('predict',lock.inputs.map(r=>r[4]),48);
 assert.equal(digest(pred.map((v,i)=>[lock.inputs[i][0],v])),report.forecasts);
 assert.equal(digest(await test('effects',history.packets,20)),report.answers);
 save('validation',{...expected,seen:lab.meta.seen});
}
