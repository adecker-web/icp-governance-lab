// Publishing is separate from compilation. No publisher token is used by this process.
import {appendFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {network} from './nns.mjs';
import {prepare,confirm} from './procedure.mjs';
import {previous,publicFile,output,repo} from './observe.mjs';
import {revision} from './gate.mjs';
const env=process.env;
const file='build/125/latest.json';
const store=value=>writeFileSync(file,JSON.stringify(value,null,2)+'\n');
const github='https://github.com/'+repo;
const summary=s=>appendFileSync(env.GITHUB_STEP_SUMMARY,s+'\n');
mkdirSync('build/125',{recursive:true});
async function visible(commit){
 for(let i=0;i<6;i++){
  try{
   const text=await publicFile(commit);
   assert.equal(text,readFileSync(file,'utf8'));
   return Date.now();
  }catch(e){
   if(i===5)throw e;
   await new Promise(resolve=>setTimeout(resolve,3000));
  }
 }
}
if(process.argv[2]==='prepare'){
 const scan=JSON.parse(env.SCAN);
 const old=await previous();
 assert.equal(old.parent,env.PARENT||null,'Evidence branch advanced');
 assert(revision(env.GITHUB_SHA));
 const report=prepare(scan,env.BUILD?JSON.parse(env.BUILD):null,env.JOB,{
  run:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT),source:env.GITHUB_SHA,prepared:Date.now()});
 store({...report,index:old.index});
 output('selected',report.scan.rows.some(r=>r.state==='selected')?'yes':'no');
 summary('# Phase 125 · Public NNS observation\n');
 summary('Latest proposal #'+scan.head+' · '+scan.open+' open · '+scan.rows.filter(r=>r.state==='selected').length+' selected');
 summary('Build job — '+env.JOB+'. The report covers evidence only. No vote is submitted.');
}else if(process.argv[2]==='readback'){
 const published=await visible(env.COMMIT);
 const report=JSON.parse(readFileSync(file));
 summary('[Public evidence]('+github+'/blob/'+env.COMMIT+'/latest.json) · read back '+new Date(published).toISOString());
 if(report.scan.rows.some(r=>r.state==='selected')){
  const result=await confirm(report,env.COMMIT,published,await network(),report.index);
  store(result);
  for(const x of result.checks)summary('- #'+x.id+' · '+x.verdict+' · '+(x.verified?'timely':'no timely result established'));
 }
}else if(process.argv[2]==='receipt'){
 await visible(env.COMMIT);
 summary('[Post-publication checks]('+github+'/blob/'+env.COMMIT+'/latest.json)');
}else throw Error('Unknown mode');
