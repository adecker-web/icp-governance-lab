// Read-only independent reproduction check. Require the same build before querying the peer.
import {Actor,Cbor,StatePaths} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {Principal} from '@icp-sdk/core/principal';
import {agent,pack,verifyState,leaf,readControls} from '../challenge69/control.mjs';
import {groups} from '../ensemble120/control.mjs';
import {hash} from '../proof112/io.mjs';
import {lab,replay} from './api.mjs';
import pins from './manifest.json' with {type:'json'};
import assert from 'node:assert/strict';
const service=()=>IDL.Service({checkpoint:IDL.Func([],[IDL.Record({wire:IDL.Text,proof:IDL.Opt(IDL.Vec(IDL.Nat8))})],['query'])});
export function compare(rows){
 assert.equal(rows[0].id,lab);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 const times=rows.map(r=>r.time);
 assert(Math.max(...times)-Math.min(...times)<=150);
 const links=groups(rows.map(r=>[r.id,r.controllers]));
 return {controllerGroups:links.length,sharedGroups:links.filter(g=>g.length>1),
  ownership:'Unverified. Distinct keys alone cannot establish different operators.'};
}
async function check(a,id,wire){
 const who=Principal.fromText(id);
 const state=await a.readState({canisterId:who},{paths:[StatePaths.canisterControllers(who),
  StatePaths.canisterModuleHash(who),StatePaths.time]});
 const {cert,canisterId,time}=await verifyState(a,id,pack(state.certificate),false);
 assert.equal(Buffer.from(leaf(cert,canisterId,'module_hash')).toString('hex'),pins.wasm,'Wrong program');
 const controllers=Cbor.decode(leaf(cert,canisterId,'controllers')).map(c=>Principal.fromUint8Array(c).toText());
 assert(controllers.length>0&&new Set(controllers).size===controllers.length);
 const api=Actor.createActor(service,{agent:a,canisterId});
 const reply=await api.checkpoint();
 assert.equal(reply.proof.length,1);
 const p=await verifyState(a,id,pack(reply.proof[0]),false);
 assert(Math.abs(p.time-time)<150);
 assert.equal(Buffer.from(leaf(p.cert,canisterId,'certified_data')).toString('hex'),pins.checkpoint);
 assert.equal(hash(reply.wire),pins.checkpoint);
 assert.equal(reply.wire,wire);
 return {id,time,controllers};
}
if(import.meta.main){
 const peers=process.argv.slice(2);
 assert(peers.length<=8&&new Set([lab,...peers]).size===1+peers.length,'Supply distinct canister IDs');
 for(const id of peers)assert.equal(Principal.fromText(id).toText(),id);
 const a=await agent(),wire=await replay();
 const [labs,departments]=await Promise.all([Promise.all([lab,...peers].map(id=>check(a,id,wire))),readControls()]);
 const result=compare([...labs,...departments.rows]);
 console.log(JSON.stringify({verifiedLabs:labs.map(x=>x.id),departments:departments.rows.length,...result}));
}
