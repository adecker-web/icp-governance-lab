import {execFileSync} from 'node:child_process';
import {Worker} from 'node:worker_threads';
import {packet,probes,select} from './probes.mjs';
import {history} from './history.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
import assert from 'node:assert/strict';
const worker=new Worker(new URL('./isolate.mjs',import.meta.url),{resourceLimits:{maxOldGenerationSizeMb:64,stackSizeMb:3}});
let n=0,total=0;
async function run(a,b,plan,tests){
 const raw=execFileSync('build/12/runner',[],{input:packet(a,b,plan),maxBuffer:2500000,timeout:8000});
 const count=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Test worker timeout')),10000);
   const fail=error=>{clearTimeout(timer);reject(error)};
   worker.once('error',fail);
   worker.once('message',v=>{clearTimeout(timer);worker.off('error',fail);resolve(v)});
   worker.postMessage({raw,old:a,next:b,tests});
 });
 n++;total+=count;
}
try{
 for(const x of history)await run(limits[x.old].caps,limits[x.next].caps,x.plan,x.tests);
 // Controls include new limits above Phase 11's fixed test profile, an unchanged
 // pair, and a release where a previously constrained workload now succeeds.
 const a=[1000,50000,16,1000,0,20000];
 for(let k=0;k<6;k++){
   const b=a.slice();b[k]=[800,49000,9,800,2400,19000][k];
   for(const [first,second] of [[a,b],[a,a],[b,a]]){
     const plan=select(first,second,{primary:k,secondary:(k+3)%6,shape:1});
     const tests=probes(first,second,plan);
     assert.equal(tests.some(x=>!x.before&&x.after>0),second===b);
     await run(first,second,plan,tests);
   }
 }
 if(process.argv.includes('--live')){
   const {evaluate,collect:load}=await import('./score.mjs');
   const data=await load();await evaluate(data);
   for(const x of data.obs.items.filter(x=>!x.example&&x.receipt.length)){
     const a=x.previous.caps.map(Number),b=x.candidate.caps.map(Number),s=x.score;
     const plan=select(a,b,{primary:s.risk,secondary:s.check,shape:s.stance});
     await run(a,b,plan,probes(a,b,plan));
   }
 }
 console.log(n,'isolated suites and',total,'WebAssembly fixtures passed in V8');
}finally{await worker.terminate()}
