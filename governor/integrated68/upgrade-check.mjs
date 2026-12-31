// Compare the exact deployed modules with the proposed feed changes on an isolated subnet.
import {PocketIc,PocketIcServer} from '@dfinity/pic';
import {IDL} from '@icp-sdk/core/candid';
import {resolve} from 'node:path';
import {readFileSync as read,mkdtempSync,rmSync} from 'node:fs';
import assert from 'node:assert/strict';
import {binary,sha} from '../differential/runtime.mjs';
import pins from '../rehearse67/pins.json' with {type:'json'};
const rev='539df96322afb38c06bcb03f59ebeecb3c682884';
export async function subnet(fn){
 const dir=mkdtempSync('/tmp/ssgi68-'),saved=process.env.TMPDIR;
 let server,pic;
 try{
  process.env.TMPDIR=dir;
  const binPath=resolve('build/13/runtime',rev,'pocket-ic');
  binary(rev,pins[rev]);
  server=await PocketIcServer.start({binPath,ttl:240});
  pic=await PocketIc.create(server.getUrl());
  await pic.setTime(1798754000000);
  await fn(pic);
 }finally{
  if(pic)await pic.tearDown();
  if(server)await server.stop();
  if(saved)process.env.TMPDIR=saved;else delete process.env.TMPDIR;
  rmSync(dir,{recursive:true,force:true});
 }
}
if(import.meta.main)await subnet(async pic=>{
 for(const [folder,pin] of [['preflight66','d5d71b8982cc8b527af95910298bbf2f32a43f08a07a56e21e4da41e3299aee3'],
   ['rehearse67','7c5c49cf3d59848e74200908dbd8e0eb1fada6c539e7b0d751df6d39bc1b4a7f']]){
  const prior=read('build/68/'+folder+'.wasm'),next=read('deploy/'+folder+'/'+folder.slice(0,-2)+'.wasm');
  assert.equal(sha(prior),pin);assert.equal(sha(next),JSON.parse(read(folder+'/manifest.json')).wasm);
  const canisterId=await pic.createCanister();
  const snapshot=async()=>IDL.decode([IDL.Record({wire:IDL.Text,pending:IDL.Nat})],
    await pic.queryCall({canisterId,method:'snapshot',arg:IDL.encode([],[])}))[0];
  await pic.installCode({canisterId,wasm:prior});
  const before=await snapshot();
  await pic.upgradeCanister({canisterId,wasm:next,upgradeModeOptions:{skip_pre_upgrade:[],wasm_memory_persistence:[{keep:null}]}});
  const after=await snapshot();
  assert.equal(after.wire,before.wire);
  assert.equal(after.pending,before.pending);
  console.log(folder,'journal preserved',before.wire.length);
 }
});
