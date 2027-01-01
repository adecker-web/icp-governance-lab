import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import t from './training.json' with {type:'json'};
import {assignments} from '../semantics73/read.mjs';
import {cases} from './cases.mjs';
import {query} from './kernel.mjs';
const collect=process.argv[2]==='collect';
const receipt=collect?null:JSON.parse(readFileSync('equivalence74/opening.json'));
if(receipt)console.log('Verified stored Lab checkpoint',await verify(receipt));
const lab=await live(receipt?.id??process.argv[3]);
console.log('Live weights, program and training verified',lab.seen);
for(let i=0;i<t.lessons.length;i+=64){
 const chunk=t.lessons.slice(i,i+64);
 const y=await lab.classify(chunk.map(([id])=>t.lines[id].x));
 assert.deepEqual(y,chunk.map(([,label])=>label));
}
const q=query(cases[0],[0,0,0],{id:0});
const all=[q,{...q,proof:[[0],[0]]},{...q,examples:[]},{...q,text:q.text+' Unless C.'},{...q,stop:1},{...q,stop:2}];
assert.deepEqual((await lab.replay(all)).map(t=>t[1]),[0,2,2,2,1,2]);
if(collect)writeFileSync('build/74/opening.json',JSON.stringify(lab.receipt)+'\n');
if(process.argv[2]==='audit'){
 const batch=cases.flatMap((row,id)=>assignments.map(f=>query(row,f,{id})));
 for(let i=0;i<batch.length;i+=48)await lab.replay(batch.slice(i,i+48));
 console.log('Verified',batch.length,'Lab decisions against the independent interpreter.');
}
