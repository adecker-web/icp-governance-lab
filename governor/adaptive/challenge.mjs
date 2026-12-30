// Exercise state restoration only in copies of the lab's toy application.
// A fresh PocketIC instance runs each repeat. No release or user code is modified.
import {execFileSync} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,symlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {binary,sha} from '../differential/runtime.mjs';
import {archive} from './history.mjs';
import {check} from './controls.mjs';
const version=archive.at(-1).next;
const digest=binary(version);
const clean=read('adaptive/workloads.cpp','utf8');
const injection='load((u32)&ticks,12,4);';
assert.equal(clean.split(injection).length,2);
const cases=['u32 empty=0;save(0,(u32)&empty,4);','ticks=0;','state=0;',''];
const variants=[];
for(const [i,change] of cases.entries()){
 const dir=resolve('build/14/challenge',String(i));
 for(const sub of ['adaptive','differential','build/13'])mkdirSync(dir+'/'+sub,{recursive:true});
 write(dir+'/adaptive/workloads.cpp',clean.replace(injection,injection+change));
 write(dir+'/differential/workloads.cpp',read('differential/workloads.cpp'));
 execFileSync('python3',[resolve('adaptive/fixture.py')],{cwd:dir});
 if(!existsSync(dir+'/build/13/runtime'))symlinkSync(resolve('build/13/runtime'),dir+'/build/13/runtime','dir');
 const plans=archive.map(x=>[x.id,x.plan]);
 const src='import {measure,fixture} from '+JSON.stringify(pathToFileURL(resolve('adaptive/execute.mjs')).href)+';'+
   'const runs={};for(const [id,plan] of '+JSON.stringify(plans)+')runs[id]=await measure('+JSON.stringify(version)+',plan);'+
   'console.log(JSON.stringify({fixture,runs}))';
 variants.push(JSON.parse(execFileSync('node',['--input-type=module','-e',src],{cwd:dir,timeout:300000})));
 console.log('Finished variant',i,variants[i].fixture);
}
const data={plans:sha(read('adaptive/outputs.json')),version,digest,variants};
console.log(check(data));
const file='adaptive/challenge.json',body=JSON.stringify(data)+'\n';
if(existsSync(file))assert.equal(read(file,'utf8'),body);
else write(file,body);
