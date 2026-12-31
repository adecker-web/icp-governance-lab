// Rehearsal only. Each process receives the public roster, never another ballot.
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {randomBytes} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {manifest,run} from './replay.mjs';
import {hashPlan,verifyPanel} from './ballots.mjs';
import {liveGrouping,separate} from './policy.mjs';
const children=[];
const mock=process.argv.includes('--candidate-test');
const file=(name,data)=>{const path='build/39/'+name+'.json';writeFileSync(path,JSON.stringify(data)+'\n');return path};
const cli=(...args)=>execFileSync(process.execPath,['guard39/round.mjs',...args],{encoding:'utf8'});
async function line(it){
 const row=await it.next();
 if(row.done)throw Error('Reviewer unavailable');
 return JSON.parse(row.value);
}
try{
 for(let j=1;j<=7;j++){
   const p=spawn(process.execPath,['guard39/operator.mjs',String(j)],{stdio:['pipe','pipe','inherit']});
   const it=createInterface({input:p.stdout})[Symbol.asyncIterator]();
   children.push({p,it});
 }
 const roster=await Promise.all(children.map(c=>line(c.it)));
 const keys=roster.map(x=>x.key);
 const plan=mock?JSON.parse(cli('prepare',file('roster',{keys,groups:separate}),...keys.map((key,i)=>file('dummy-'+i,{key,fictional:true})))):{scope:'SSGI/guard39/rehearsal/v1',round:randomBytes(32).toString('hex'),module:manifest.wasm,bundle:manifest.pins,
   keys,groups:liveGrouping};
 for(const c of children)c.p.stdin.end(JSON.stringify(plan)+'\n');
 const seats=await Promise.all(children.map(c=>line(c.it)));
 const bundle={plan,seats},anchor=await hashPlan(plan);
 const result=await verifyPanel(bundle,anchor,await run());
 if(mock){
   if(result.verifiedOperators!==null||result.binding)throw Error('Self-report credited');
   console.log(cli('verify',file('candidate',plan),anchor,...seats.map((r,j)=>file('test-seat-'+j,r))));
 }else writeFileSync('build/39/exercise.json',JSON.stringify(bundle,null,1)+'\n');
 console.log('Round',anchor,result);
}finally{for(const {p} of children)if(p.exitCode===null)p.kill()}
