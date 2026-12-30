// Apply changes only to private copies of the synthetic test fixture.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync as read,writeFileSync as write,mkdirSync,symlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {binary,sha} from '../differential/runtime.mjs';
import {check,plans,cases} from './controls.mjs';
import {pairs,replay} from './replay.mjs';
const version=pairs.at(-1).next,digest=binary(version);
const clean=read('adaptive/workloads.cpp','utf8'),base=read('differential/workloads.cpp','utf8');
const hook='load((u32)&ticks,12,4);';
const mutations=['u32 empty=0;save(0,(u32)&empty,4);','ticks=0;','state=0;',''];
const variants=[];
for(let i=0;i<10;i++){
 const dir=resolve('build/15/challenge',String(i));
 for(const name of ['adaptive','differential','build/13'])mkdirSync(dir+'/'+name,{recursive:true});
 let src=base,change=mutations[i];
 if(i>=4){
   // Track only explicit writes. The initial stable-memory allocation sets no dependency.
   const trail=[12,13,21,23,31,32][i-4];
   src=src.replace('static u32 state=0,ticks=0;', 'static u32 state=0,ticks=0,history=0;')
     .replace('if(!pages()&&grow(1)!=0)', 'if(pages())history=(history%10)*10+1; if(!pages()&&grow(1)!=0)')
     .replace('void ring(){ticks++;}', 'void ring(){ticks++;history=(history%10)*10+2;}')
     .replace('void record(){state=', 'void record(){history=(history%10)*10+3;state=');
   // Clear the affected field during pre-upgrade after the app saved it.
   const loss=['','u32 zero=0;save(0,(u32)&zero,4);','u32 zero=0;save(12,(u32)&zero,4);','u32 zero=0;save(8,(u32)&zero,4);'][trail%10];
   change='if(history=='+trail+'){'+loss+'}';
 }
 const at=i<4?hook:'save(12,(u32)&ticks,4);';
 assert.equal(clean.split(at).length,2);
 write(dir+'/adaptive/workloads.cpp',clean.replace(at,at+change));
 write(dir+'/differential/workloads.cpp',src);
 execFileSync('python3',[resolve('adaptive/fixture.py')],{cwd:dir});
 if(!existsSync(dir+'/build/13/runtime'))symlinkSync(resolve('build/13/runtime'),dir+'/build/13/runtime','dir');
 const tasks=[];
 if(i<4)for(const {id} of pairs)tasks.push([id,[replay(id)]]);
 if(i>=3)for(const x of cases)if(i===3||x.target===i-4)tasks.push([x.id,plans(x.id)]);
 const js='import {measure,fixture} from '+JSON.stringify(pathToFileURL(resolve('adaptive/execute.mjs')).href)+';'+
   'const runs={}; for(const [id,list] of '+JSON.stringify(tasks)+'){runs[id]=[];for(const plan of list)runs[id].push(...await measure('+JSON.stringify(version)+',plan))}console.log(JSON.stringify({fixture,runs}))';
 variants.push(JSON.parse(execFileSync('node',['--input-type=module','-e',js],{cwd:dir,timeout:480000})));
 console.log('Completed variant',i,variants[i].fixture);
}
const data={version,digest,variants,hashes:['outputs','holdout','baseline'].map(k=>sha(read('stateful/'+k+'.json')))};
console.log(check(data));
const file='stateful/challenge.json',body=JSON.stringify(data)+'\n';
if(existsSync(file))assert.equal(body,read(file,'utf8'));
else write(file,body);
