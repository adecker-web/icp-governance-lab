// These controlled variants only change our sample application. They never enter
// the governor's real release evidence. All model plans were frozen first.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,mkdirSync,symlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {binary,sha} from './runtime.mjs';
import runs from './observations.json' with {type:'json'};
import {compare} from './compare.mjs';
import {archive} from './history.mjs';
const version=archive.at(-1).next;
binary(version);
const variants=[
 ['load((u32)&v,0,4);answer(v);','load((u32)&v,0,4);answer(v+1);'],
 ['u64 used=cost(0)-begin;','for(u32 j=0;j<n;j++)a=a*1664525u+1013904223u;u64 used=cost(0)-begin;'],
 ['void ring(){ticks++;}','void ring(){ticks+=2;}'],
 ['echo(){answer(number()+1);}','echo(){answer(number()+2);}'],
 ['answer(total);','answer(total+1);'],
 ['result(){answer(state);}','result(){answer(state+1);}'],
 ['// MIT.','// MIT.']
];
const original=readFileSync('differential/workloads.cpp','utf8');
const observed=[];
for(const [i,[from,to]] of variants.entries()){
 const dir=resolve('build/13/lab',String(i));mkdirSync(dir+'/differential',{recursive:true});
 assert.equal(original.split(from).length,2);
 writeFileSync(dir+'/differential/workloads.cpp',original.replace(from,to));
 execFileSync('python3',[resolve('differential/fixture.py')],{cwd:dir});
 if(!existsSync(dir+'/build/13/runtime'))symlinkSync(resolve('build/13/runtime'),dir+'/build/13/runtime','dir');
 const esm=pathToFileURL(resolve('differential/execute.mjs')).href;
 const code='import {measure,fixture} from '+JSON.stringify(esm)+';console.log(JSON.stringify({fixture,runs:await measure('+JSON.stringify(version)+')}))';
 const result=JSON.parse(execFileSync('node',['--input-type=module','-e',code],{cwd:dir,timeout:180000}));
 for(const s of [0,1,2]){
   const flatten=a=>a[s].map(r=>r.flat());
   const proof=compare(flatten(runs.versions[version].runs),flatten(result.runs),s);
   assert.equal(proof.change,i===6?0:1<<i);
 }
 observed.push(result);console.log('Control',i,result.fixture);
}
// Shuffle with measurements obtained after publication of the native choices.
// Two tests per arm, 12 planted changes (two per category), one unchanged case.
const seed=sha(readFileSync('differential/observations.json'));
const assignments=archive.map(x=>({id:x.id,key:sha(seed+'-'+x.id)})).sort((a,b)=>a.key.localeCompare(b.key)).map(({id},i)=>[id,i===12?6:i%6]);
const body=JSON.stringify({seed,version,assignments,observed})+'\n',out='differential/challenge.json';
if(existsSync(out))assert.equal(body,readFileSync(out,'utf8'));
else writeFileSync(out,body);
