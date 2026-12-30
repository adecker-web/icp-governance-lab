// Apply changes only to private copies of the synthetic test fixture.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync as read,writeFileSync as write,mkdirSync,symlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {binary,sha} from '../differential/runtime.mjs';
import {check,plans,cases} from './controls.mjs';
import {pairs} from './replay.mjs';
const version=pairs.at(-1).next,digest=binary(version);
const clean=read('adaptive/workloads.cpp','utf8'),base=read('differential/workloads.cpp','utf8');
const variants=[];
for(let i=0;i<7;i++){
 const dir=resolve('build/16/challenge',String(i));
 for(const name of ['adaptive','differential','build/13'])mkdirSync(dir+'/'+name,{recursive:true});
 let src=base,change='';
 if(i>0){
   // Track only explicit writes. The initial stable-memory allocation sets no dependency.
   const trail=[12,13,21,23,31,32][i-1];
   src=src.replace('static u32 state=0,ticks=0;', 'static u32 state=0,ticks=0,history=0;')
     .replace('if(!pages()&&grow(1)!=0)', 'if(pages())history=(history%10)*10+1; if(!pages()&&grow(1)!=0)')
     .replace('void ring(){ticks++;}', 'void ring(){ticks++;history=(history%10)*10+2;}')
     .replace('void record(){state=', 'void record(){history=(history%10)*10+3;state=');
   // Clear the affected field during pre-upgrade after the app saved it.
   const loss=['','u32 zero=0;save(0,(u32)&zero,4);','u32 zero=0;save(12,(u32)&zero,4);','u32 zero=0;save(8,(u32)&zero,4);'][trail%10];
   change='if(history=='+trail+'){'+loss+'}';
 }
 const at='save(12,(u32)&ticks,4);';
 assert.equal(clean.split(at).length,2);
 write(dir+'/adaptive/workloads.cpp',clean.replace(at,at+change));
 write(dir+'/differential/workloads.cpp',src);
 execFileSync('python3',[resolve('adaptive/fixture.py')],{cwd:dir});
 if(!existsSync(dir+'/build/13/runtime'))symlinkSync(resolve('build/13/runtime'),dir+'/build/13/runtime','dir');
 const tasks=[];
 for(const x of cases)if(i===0||x.target===i-1)tasks.push([x.id,plans(x)]);
 const js='import {measure,fixture} from '+JSON.stringify(pathToFileURL(resolve('adaptive/execute.mjs')).href)+';'+
   'const runs={}; for(const [id,list] of '+JSON.stringify(tasks)+'){runs[id]=[];for(const plan of list)runs[id].push(...await measure('+JSON.stringify(version)+',plan))}console.log(JSON.stringify({fixture,runs}))';
 variants.push(JSON.parse(execFileSync('node',['--input-type=module','-e',js],{cwd:dir,timeout:480000})));
 console.log('Completed variant',i,variants[i].fixture);
}
const data={version,digest,variants,hashes:['lessons.json','briefs.json','plan.mjs'].map(k=>sha(read('council/'+k)))};
console.log(check(data));
const file='council/challenge.json',body=JSON.stringify(data)+'\n';
if(existsSync(file))assert.equal(body,read(file,'utf8'));
else write(file,body);
