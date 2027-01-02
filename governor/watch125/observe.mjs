import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {appendFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {network} from './nns.mjs';
import {observe,refs} from './procedure.mjs';
import {revision} from './gate.mjs';
import assert from 'node:assert/strict';
const run=promisify(execFile);
export const repo='adecker-web/icp-governance-lab',branch='phase125-evidence';
const remote='https://github.com/'+repo+'.git';
export function output(name,value){
 assert(!/[\r\n]/.test(value));
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,name+'='+value+'\n');
}
export async function publicFile(sha){
 assert(revision(sha));
 const url='https://raw.githubusercontent.com/'+repo+'/'+sha+'/latest.json';
 const {stdout}=await run('curl',['-fsS','--max-time','25',url],{maxBuffer:4*1024*1024});
 return stdout;
}
export async function previous(){
 const {stdout}=await run('git',['ls-remote',remote,'refs/heads/'+branch]);
 if(!stdout.trim())return {parent:null,index:{}};
 const parent=stdout.split('\t')[0];
 const doc=JSON.parse(await publicFile(parent));
 assert.equal(doc.phase,125);
 return {parent,index:doc.index??{}};
}
export async function sourceRefs(){
 const {stdout}=await run('git',['ls-remote','https://github.com/dfinity/ic.git','refs/heads/master',
  'refs/heads/rc--*','refs/tags/release-*','refs/tags/ledger-suite-icrc-*'],{maxBuffer:4*1024*1024});
 return refs(stdout);
}
if(import.meta.main){
 const {parent,index}=await previous();
 const result=await observe(await network(),sourceRefs,index);
 const wire=JSON.stringify(result);
 assert(Buffer.byteLength(wire)<110000,'Scan too large to hand off safely');
 mkdirSync('build/125',{recursive:true});
 writeFileSync('build/125/observation.json',wire+'\n');
 output('scan',wire);output('parent',parent??'');
 output('revision',result.task?.revision??'');output('roles',result.task?.roles??'');
 console.log('Head',result.head,'Open',result.open,'Selected',result.rows.filter(x=>x.state==='selected').length);
}
