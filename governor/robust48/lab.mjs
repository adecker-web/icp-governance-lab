// Read only certified module and controller state for SSGI's own seven departments.
import {HttpAgent,StatePaths,Certificate,lookupResultToBuffer as bytes} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import ids from '../swarm41/departments.json' with {type:'json'};
import workers from '../swarm41/workers.json' with {type:'json'};
import {digest} from '../economics/format.mjs';

const dest='build/48/';
mkdirSync(dest,{recursive:true});
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const names=Object.keys(ids);
assert.equal(names.length,7);
assert.equal(new Set(Object.values(ids)).size,7);
async function examine(archive){
 const rows=await Promise.all(names.map(async (name,i)=>{
  const id=ids[name],canisterId=Principal.fromText(id),principal={canisterId};
  const controller=StatePaths.canisterControllers(canisterId),module=StatePaths.canisterModuleHash(canisterId);
  const cert=archive?archive[i].certificate:Buffer.from((await agent.readState(principal,
   {paths:[controller,module,StatePaths.time]})).certificate).toString('hex');
  const proof=await Certificate.create({rootKey:agent.rootKey,principal,
   certificate:Uint8Array.from(Buffer.from(cert,'hex')),disableTimeVerification:!!archive});
  const get=p=>p.decode(bytes(proof.lookup_path(p.path)));
  const hash=Buffer.from(get(module)).toString('hex'),controllers=get(controller).map(p=>p.toText()).sort();
  assert.equal(hash,workers.modules[name]);
  assert.ok(controllers.length>0);
  const row={name,id,hash,controllers,stamp:get(StatePaths.time).getTime(),certificate:cert};
  if(archive)assert.deepEqual(row,archive[i]);
  return row;
 }));
 if(archive)assert.deepEqual(archive,rows);
 return rows;
}
const compact=rows=>rows.map(({certificate,stamp,...r})=>r);
if(process.argv.includes('--capture')){
 const rows=await examine();
 write(dest+'certificates.json',JSON.stringify(rows)+'\n',{flag:'wx'});
 console.log('Read seven certified administrative records');
}else{
 const saved=await examine(JSON.parse(read('robust48/certificates.json')));
 if(process.argv.includes('--live')){
  assert.deepEqual(compact(await examine()),compact(saved));
  const lab=read('build/45/lab.json');
  assert.equal(await digest(lab),'355b9893cf67ec0a0dfade5d1eae98462850c440a45be435f142701ad7c801af');
 }
 const controllers=new Set(saved.flatMap(x=>x.controllers));
 console.log(saved.length,'departments with',controllers.size,'distinct administrative controllers');
 assert.equal(controllers.size,1);
}
