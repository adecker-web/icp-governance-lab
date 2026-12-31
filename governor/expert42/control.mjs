import {HttpAgent,StatePaths,Certificate,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import roles from '../swarm41/departments.json' with {type:'json'};
import workers from '../swarm41/workers.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
const agent=await HttpAgent.create({host:'https://icp-api.io'});
async function examine(before,archive){
 const ids={...roles},hashes={...workers.modules};
 if(!before){
   ids.coordinator=JSON.parse(read('expert42/deployment.json')).id;
   hashes.coordinator=manifest.wasm;
 }
 const saved=archive?JSON.parse(read(before?'expert42/before.json':'expert42/after.json')):null;
 if(saved)assert.equal(saved.length,Object.keys(ids).length);
 const results=await Promise.all(Object.entries(ids).map(async([name,id],i)=>{
   const canisterId=Principal.fromText(id),principal={canisterId};
   const ctrl=StatePaths.canisterControllers(canisterId),code=StatePaths.canisterModuleHash(canisterId);
   const certificate=archive?saved[i].certificate:Buffer.from((await agent.readState(principal,{paths:[ctrl,code,StatePaths.time]})).certificate).toString('hex');
   const c=await Certificate.create({rootKey:agent.rootKey,principal,certificate:Uint8Array.from(Buffer.from(certificate,'hex')),disableTimeVerification:archive});
   const get=p=>p.decode(lookup(c.lookup_path(p.path)));
   const hash=Buffer.from(get(code)).toString('hex'),controllers=get(ctrl).map(p=>p.toText()).sort();
   const stamp=get(StatePaths.time).getTime();
   assert.equal(hash,hashes[name]);assert.equal(controllers.length,1);
   const entry={name,id,hash,controllers,stamp,certificate};
   if(archive)assert.deepEqual(saved[i],entry);
   return entry;
 }));
 assert.equal(new Set(results.flatMap(r=>r.controllers)).size,1);
 console.log(results.length,'certified modules with one common controller',before?'before':'after');
 return results;
}
if(process.argv.includes('--before')||process.argv.includes('--after')){
 const before=process.argv.includes('--before');
 write(before?'expert42/before.json':'expert42/after.json',JSON.stringify(await examine(before,false),null,2)+'\n',{flag:'wx'});
}else{
 const [pre,post]=await Promise.all([examine(true,true),examine(false,true)]);
 const {verify}=await import('./receipt.mjs'),{run}=await import('./replay.mjs');
 const p=await verify(JSON.parse(read('expert42/receipt.json')),await run(),true);
 assert.ok(p.complete&&pre.every(x=>x.stamp<=p.openedMs)&&post.every(x=>x.stamp>=p.finishMs));
 assert.deepEqual(pre[0].controllers,post[0].controllers);
 if(process.argv.includes('--live'))assert.deepEqual((await examine(false,false))[0].controllers,post[0].controllers);
}
