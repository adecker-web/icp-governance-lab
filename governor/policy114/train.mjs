// Training is isolated from both reading exams, recommendations and tallies.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tags,fit,tune} from './reader.mjs';
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
const load=f=>JSON.parse(read(f+'.json'));
const prior=load('policy113/vectors'),extra=load('policy114/extra');
export function lines(file,n){
 const blocks=read(file+'.txt','utf8').trim().split(/^# .+$/m).slice(1).map(s=>s.trim().split('\n'));
 assert.equal(blocks.length,6);assert.ok(blocks.every(g=>g.length===n));
 return blocks.flat();
}
export function training(){
 const a=lines('policy113/lessons',10),b=lines('policy114/extra',10);
 assert.equal(new Set([...a,...b]).size,120);
 const rows=[];
 for(let i=0;i<60;i++)rows.push([...prior.train[i],...tags(a[i])],[...extra[i],...tags(b[i])]);
 return rows;
}
if(import.meta.main){
 const rows=training(),model=fit(rows);
 const {folds,scale}=tune(rows,model);
 const sources=Object.fromEntries(['policy113/vectors.json','policy113/lessons.txt','policy114/train.mjs','policy114/reader.mjs','policy114/extra.txt','policy114/encode.py','policy114/extra.json'].map(p=>[p,hash(read(p))]));
 const rule={sources,base:prior.base,model:hash(JSON.stringify(model)),scale,folds};
 mkdirSync('build/114',{recursive:true});
 const json=JSON.stringify(rule)+'\n';write('build/114/fit.json',json);
 console.log('Frozen fit',hash(json),'scale',scale,'fold results',folds.map(f=>f.hits));
}
