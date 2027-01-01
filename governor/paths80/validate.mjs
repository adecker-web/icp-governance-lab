import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {run,describe} from './model.mjs';
import {hash,save} from './io.mjs';
import opening from './opening.json' with {type:'json'};
import cases from './cases.json' with {type:'json'};
import report from './report.json' with {type:'json'};
const stamp=await verify(opening),lab=process.argv[2]==='--offline'?null:await live(opening.id);
const batches=[];
for(const r of cases){
 const pair=[0,1].map(m=>[[24,m],...r.packet.slice(1)]);
 let batch=batches.at(-1);
 if(!batch||batch.length>=24||batch.concat(pair).flat(2).length>7000){batch=[];batches.push(batch)}
 batch.push(...pair);
}
const results=[];
for(let i=0;i<batches.length;i+=3){
 const rows=await Promise.all(batches.slice(i,i+3).map(b=>lab?lab.compare(b):b.map(run)));
 results.push(...rows.flat().map(describe));
}
const pairs=cases.map((_,j)=>[results[2*j],results[2*j+1]]);
assert.equal(hash(JSON.stringify(pairs)),report.pathDigest);
for(const [i,c] of cases.entries())for(const path of pairs[i]){
 assert.equal(path[0].applied,1);
 assert.equal(path[0].blocked,0);
 assert.equal(path[1].contrast,0);
 assert.ok(path[3]);
 assert.deepEqual(path[0].two,pairs[i][0][0].two);
 assert.deepEqual(path[0].seven,pairs[i][0][0].seven);
}
console.log('Checked',pairs.length,'registry cases,',results.length,'rule sets,',4*results.length,'decision paths',lab?'on the Lab':'locally');
if(lab)save('validation',{stamp,id:opening.id,observed:lab.seen,packets:results.length,paths:results.length*4,digest:report.pathDigest});
