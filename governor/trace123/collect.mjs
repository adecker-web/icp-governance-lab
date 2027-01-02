// Build a projection. Never change the published observations during a refresh.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {pack,leaf,verifyState} from '../challenge69/control.mjs';
import {batch,connect,governance,publication,path,roster,targets,directoryRows,retry} from './service.mjs';
import {predict} from './reader.mjs';
import assert from 'node:assert/strict';
const work='build/123/',load=f=>JSON.parse(read(f+'.json')),save=(k,v)=>write(work+k+'.json',JSON.stringify(v)+'\n');
const filings=load('trace123/filings'),hist=load('trace123/history');
assert.deepEqual(predict(filings),load('../benchmarks/v4/predictions'));
const {g,s,agent}=await connect();
const refresh=process.argv.includes('--refresh');
const verify=process.argv.includes('--verify');
async function cached(key,fn){
 const name=work+key+'.json';
 if(!refresh&&!verify&&existsSync(name))return JSON.parse(read(name));
 const item=await fn();save(key,item);return item;
}
async function checkInstall(){
 const all=await roster(s);
 const sample=verify?load('trace123/observations').sample:all.slice(0,10);
 assert(sample.every(row=>all.some(r=>JSON.stringify(r)===JSON.stringify(row))));
 const data=await batch(sample.flatMap((row,i)=>row.map((id,j)=>[i,targets[j],id])),async ([i,role,id])=>{
  if(!id)return {i,role,id,hash:null,time:null,proof:null};
  const canisterId=Principal.fromText(id);
  const raw=await retry(()=>agent.readState(canisterId,{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}));
  const proof=pack(raw.certificate);
  const {cert,time}=await verifyState(agent,id,proof,false);
  const digest=leaf(cert,canisterId,'module_hash');
  return {i,role,id,hash:digest?Buffer.from(digest).toString('hex'):null,time,proof};
 });
 const times=data.filter(r=>r.time).map(r=>r.time);
 assert(Math.max(...times)-Math.min(...times)<=300);
 save('proofs',data.map(r=>r.proof));
 console.log('Certified modules',times.length,'of',data.length,'span',Math.max(...times)-Math.min(...times));
 return {sample,roster:all.map(r=>r[1]),machines:data.map(({proof,...item})=>item)};
}
async function checkBinaries(){
 const result=await batch(filings,async ({id,hash})=>{
  const nns=await cached('nns-'+id,()=>governance(g,id));
  const library=await cached('sns-'+id,()=>publication(s,hash));
  console.log(id,nns?.bytes??'-',library?.bytes??'-');
  return {id,nns,library};
 },3);
 return result;
}
const [programs,{steps,initialLength},dir,previous,installed]=await Promise.all([
 checkBinaries(),path(s),directoryRows(g,hist.cases),batch(hist.cases,r=>governance(g,r.id),2),checkInstall()
]);
const observed={programs,steps,initialLength,dir,previous,...installed};
save('observations',observed);
console.log('Signed queries',programs.length,'requested, NNS',programs.filter(r=>r.nns).length,'SNS-W',programs.filter(r=>r.library).length,'steps',steps.length);
if(verify){
 const old=load('trace123/observations');
 // A later live roster, module set or retained history may differ. State drift is not a rewrite of the snapshot.
 assert.deepEqual(steps.slice(0,old.steps.length),old.steps,'Default path history changed');
 let retired=0,changed=0;
 for(const [i,r] of programs.entries()){
  const o=old.programs[i];assert.equal(r.id,o.id);assert.deepEqual(r.library,o.library);
  if(o.nns&&!r.nns)retired++;
  else if(o.nns)assert.deepEqual(r.nns,o.nns);
 }
 for(const [i,r] of previous.entries())if(r&&old.previous[i])assert.deepEqual(r,old.previous[i]);
 for(const [i,r] of installed.machines.entries())if(r.hash!==old.machines[i].hash)changed++;
 console.log('Retired software filings',retired,'changed modules',changed,'directory changed',JSON.stringify(dir)!==JSON.stringify(old.dir));
}
