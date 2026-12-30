import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {original,fresh,final,replay,metrics,pair} from './benchmark.mjs';
import {packet} from '../sgm/model.mjs';
for(const folder of ['pilot','ablation']){
 const source=JSON.parse(readFileSync('sgm2/'+folder+'/outputs.json'));
 const cases=[...original,...fresh,...(folder==='pilot'?[]:final),...replay];
 assert.equal(Object.keys(source).length,cases.length);
 const lines=cases.map(x=>{
   const {text,context}=packet(x.input);
   return '0 0 0\t'+text+'\t'+context+'\n';
 }).join('');
 const predicted=execFileSync('build/22/'+folder+'/replay',[],{input:lines,encoding:'utf8'}).trim().split('\n');
 assert.equal(cases.length,predicted.length);
 const data=cases.map((x,i)=>{
   const out=predicted[i].split(' ').map(Number);
   assert.deepEqual(out,source[x.id]);
   return pair(x.id,x.input,x.a.output,out,{expected:x.expected,reversed:x.reversed});
 });
 const rows=data.filter(x=>x.reversed!==undefined);
 console.log(folder,'historical holds without a reversal',metrics(rows,'b').extra,
   'reproduced predictions',data.length);
}
