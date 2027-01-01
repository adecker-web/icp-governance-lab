import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live} from './api.mjs';
import {hash,save} from './io.mjs';
import {packets} from './grade.mjs';
import {plan} from './model.mjs';
import cases from './cases.json' with {type:'json'};
import forecasts from './predictions.json' with {type:'json'};
import results from './report.json' with {type:'json'};
const raw=packets(cases),digest=out=>hash(JSON.stringify(out));
assert.equal(digest(raw.map(plan)),results.packetsDigest);
if(process.argv[2]==='--offline'){
 console.log('Saved replay',cases.length,'cases',raw.length,'plans');
}else{
 const start=JSON.parse(readFileSync('adaptive81/opening.json'));
 const lab=await live(start.id),valid=forecasts.filter(x=>x.p);
 const check=async(method,rows,n)=>{
  const batches=[];
  for(let i=0;i<rows.length;i+=n)batches.push(rows.slice(i,i+n));
  const all=[];
  for(let i=0;i<batches.length;i+=4){
   const chunk=await Promise.all(batches.slice(i,i+4).map(x=>lab[method](x)));
   all.push(...chunk.flat());
   if(i%32===0)console.log(method,all.length,'of',rows.length);
  }
  return all;
 };
 assert.deepEqual(await check('forecast',valid.map(x=>x.x),128),valid.map(x=>x.p));
 const rows=await check('review',raw,48);
 assert.equal(digest(rows),results.packetsDigest);
 const s=[1,2,2000],f=[0,1,2,8000];
 const tests=[[],[[]],[[1,2,0,0,0,1]],[[1,1,121,0,0,0],s,f,s],[[1,2,0,1,0,0],s,f,s],
  [[1,2,0,1,1,0],s,f,[1,2,5000]],[[1,2,0,1,0,2],s,f,[1,2,5000]],[[1,2,0,1,0,0],s,f,[1,2,5000]],
  [[1,2,0,1,0,0],[1,2],[2,2,1,3,4,1],[1,2,3,5]],[[1,1,0,1,0,0],s,f,s],[[2,1,0,1,0,0],s,f,s]];
 const probes=await lab.review(tests);
 assert.deepEqual(probes.map(x=>x[0][0]),[0,0,10,12,13,9,11,7,6,0,0]);
 const report={id:start.id,seen:lab.meta.seen,forecasts:valid.length,cases:cases.length,plans:rows.length,controlled:tests.length,digest:digest(rows)};
 console.log(report);save('validation',report);
}
