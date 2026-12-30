import {execFileSync as exec} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {original,fresh,final,transfer,replay} from '../sgm2/benchmark.mjs';
import {packet,actions} from '../sgm/model.mjs';
import assert from 'node:assert/strict';
const mode=process.argv[2]||'known';
const sets={known:transfer,history:replay,dev:[...original,...fresh,...final]};
const rows=mode==='blind'?JSON.parse(read('sgm3/cases.json','utf8')):sets[mode].map(x=>({id:x.id,...packet(x.input)}));
const lines=rows.map(({id,text,context})=>{
 assert.ok(/^[a-zA-Z0-9-]+$/.test(id)&&!(/[\x00-\x1f]/.test(text+context))&&text.length>0&&text.length<=138&&context.length<=128);
 return text+'\t'+context+'\n';
});
function run(path,input){
 const result=exec('build/23/'+path,[],{input,encoding:'utf8',timeout:1800000,env:{...process.env,OMP_NUM_THREADS:'7'}});
 const a=result.trim().split('\n').map(s=>s.split(' ').map(Number));
 assert.equal(a.length,rows.length);
 return a;
}
const outputs=run('model/replay',lines.map(s=>'0 0 0\t'+s).join(''));
const tags=run('tag',lines.join(''));
const data=Object.fromEntries(rows.map(({id},i)=>{
 const y=outputs[i],t=tags[i];assert.equal(y.length,7);assert.equal(t.length,9);assert.ok(actions[y[2]]&&actions[t[6+y[2]]]);
 return [id,[...y,t[5],t[6+y[2]]]];
}));
const p='sgm3/'+mode+'.json';
if(existsSync(p))assert.deepEqual(JSON.parse(read(p)),data);
else write(p,JSON.stringify(data)+'\n');
console.log(mode,rows.length,'decisions.');
if(mode!=='blind'){
 const diff=sets[mode].filter(r=>actions[data[r.id][8]]!==(r.expected??r.b.call));
 console.log('Differences from key or historical reference',diff.length);
 for(const t of diff.slice(0,12)) console.log(t.id,t.input.line,t.expected??t.b.call,actions[data[t.id][2]],actions[data[t.id][8]]);
 if(mode==='known')for(const id of ['C17','C25','C35'])console.log(id,actions[data[id][2]],actions[data[id][8]],data[id][7]);
}
