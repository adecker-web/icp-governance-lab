import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {packet} from '../sgm/model.mjs';
import tests from '../sgm/validation.json' with {type:'json'};
import last from './transfer.json' with {type:'json'};
import blind from './final.json' with {type:'json'};
import challenge from './challenge.json' with {type:'json'};
export function infer(rows,version=2){
 if(!rows.length)return {};
 const keys=new Set();
 const data=rows.map(({id,text,context})=>{
   assert.ok(typeof id==='string'&&/^[A-Za-z0-9-]+$/.test(id)&&!keys.has(id));keys.add(id);
   assert.ok(typeof text==='string'&&typeof context==='string'&&!/[\0-\x1f]/.test(text+context));
   assert.ok(Buffer.byteLength(text)<1700&&Buffer.byteLength(context)<800);
   // Inference mode ignores the three placeholder labels. They are never passed to the tokenizer.
   return '0 0 0\t'+text+'\t'+context+'\n';
 }).join('');
 const raw=execFileSync('build/'+(version===1?'21':'22')+'/model/replay',[],{input:data,encoding:'utf8',
   env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'4'},timeout:30*60*1000}).trim().split('\n');
 assert.equal(raw.length,rows.length);
 return Object.fromEntries(rows.map(({id},i)=>{
   assert.match(raw[i],/^\d+( \d+){6}$/);
   return [id,raw[i].split(' ').map(Number)];
 }));
}
export function replayLive(rows){
 const outputs=infer(rows.filter(r=>r.cert).map(r=>({id:String(r.id),...packet(r.input)})));
 return outputs;
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
 const history=JSON.parse(execFileSync(process.execPath,['sgm/packets.mjs'],{encoding:'utf8'}));
 const train=readFileSync('sgm2/train.tsv','utf8');
 for(const row of [...tests,...challenge,...blind,...last,...history])assert.ok(!train.includes('\t'+row.text+'\t'),'Release text shared with training');
 const v1=process.argv.includes('--baseline');
 const jobs=v1?[...challenge,...blind,...last]:[...tests,...challenge,...blind,...last,...history];
 const path=v1?'sgm2/base.json':'sgm2/outputs.json';
 const out=infer(jobs,v1?1:2);
 if(existsSync(path))assert.deepEqual(out,JSON.parse(readFileSync(path)));
 else writeFileSync(path,JSON.stringify(out)+'\n');
 console.log(path,Object.keys(out).length,'raw predictions');
}
