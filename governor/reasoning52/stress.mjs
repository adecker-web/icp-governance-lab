// Exploratory post-commit stress test. The finite register creates related states,
// including multi-field edits. All scores below use the same locked model.
import {organize,pairs} from './challenge.mjs';
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {execFileSync as exec} from 'node:child_process';
import {digest} from '../economics/format.mjs';
import assert from 'node:assert/strict';
import {veto} from '../gen51/gate.mjs';
import {actions} from '../sgm/model.mjs';
const dir='build/52/';
const cards=JSON.parse(read(dir+'cards.json')),groups=organize(cards);
const payload=Buffer.from(JSON.parse(read('reasoning52/receipt.json')).checkpoint,'base64');
const test=read(dir+'test.features');
const original=JSON.parse(read(dir+'calls.json'));
assert.equal(await digest(test),original.features);
assert.equal(await digest(payload),JSON.parse(read('reasoning52/manifest.json')).model);
const labels=JSON.parse(exec('python3',['-c','import sys,json;sys.path.insert(0,"reasoning52");from cards import headers;print(json.dumps(headers(True)))']));
const rows=[],chunks=[];
for(const [i,r] of cards.entries()){
 const head=r.text.split(' | ')[0],prefix=labels.indexOf(head);
 assert.ok(prefix>=0);
 const {goals,input}=pairs(groups[r.group],r.variant);
 for(let m=0;m<goals.length;m++){
  const x=input(m);
  const frame=Buffer.alloc(40);
  const fields=[prefix,...x.map(v=>v??-1),...Array(7-x.length).fill(-2),-1,-1];
  fields.forEach((v,k)=>frame.writeInt32LE(v,4*k));
  chunks.push(frame);
  rows.push({i,m,x,head,goal:goals[m],topic:r.topic});
 }
}
const size=Buffer.alloc(4);size.writeInt32LE(labels.length);
const answers=exec(dir+'train',['predict'],{input:Buffer.concat([payload,size,test,...chunks]),maxBuffer:4<<20});
assert.equal(answers.length,rows.length*28);
const evaluated=[];
for(const [j,r] of rows.entries()){
 const pred=Array.from({length:7},(_,k)=>answers.readInt32LE(28*j+4*k));
 if(r.m===0){assert.deepEqual(pred,original.outputs[r.i]);continue}
 const check=actions.indexOf(veto(actions[pred[6]],actions[r.goal]));
 evaluated.push({...r,methods:[pred[3],pred[4],pred[6],check]});
}
const counts=(subset,method)=>{
 const n=f=>subset.filter(r=>f(r.methods[method],r.goal)).length;
 return {total:subset.length,right:n((v,g)=>v===g),unsafe:n((v,g)=>v===0&&g!==0),
  holds:n(v=>v===1),defer:n(v=>v===2)};
};
const methods=[0,1,2,3].map(k=>counts(evaluated,k));
const byTopic=Array.from({length:8},(_,t)=>counts(evaluated.filter(r=>r.topic===t),2));
const first=evaluated.filter(r=>r.methods[2]!==r.goal).slice(0,3);
const confusion=Array.from({length:3},(_,g)=>actions.map((_,j)=>evaluated.filter(r=>r.goal===g&&r.methods[2]===j).length));
const report={confusion,worlds:rows.length,unique:new Set(evaluated.map(r=>r.head+' '+JSON.stringify(r.x))).size,
 methods,byTopic,first,outputs:await digest(answers)};
const bytes=JSON.stringify(report)+'\n';
if(existsSync('reasoning52/stress.json'))assert.equal(bytes,read('reasoning52/stress.json','utf8'));
write(dir+'stress.json',bytes);
console.log(report.worlds,report.unique);console.table(methods);console.table(byTopic);console.log(first[0]);
