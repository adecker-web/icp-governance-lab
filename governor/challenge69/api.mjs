import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from './control.mjs';
import {weights,serialize,decide,wire} from './kernel.mjs';
import pins from './manifest.json' with {type:'json'};
const {Nat,Nat8,Int,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8);
const entry=Record({v:Vec(Nat),mode:Nat,line:Text,features:blob,rows:Vec(Vec(Nat))});
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
  challenge:Func([Vec(entry)],[Vec(Vec(Int))],['query'])});
export const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Lab code mismatch');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Lab checkpoint mismatch');
 ensure(Math.abs(m.time-p.time)<150,'Snapshot mismatch');
 ensure(await digest(new TextEncoder().encode(serialize(weights)))===pins.checkpoint,'Local training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===serialize(weights),'Unexpected Lab');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const seen=await verify(receipt,a);
 async function check(inputs){
  ensure(inputs.length>0&&inputs.length<=128);
  const expected=inputs.map(decide);
  const result=await api.challenge(inputs.map(r=>({mode:BigInt(r.mode),line:r.line,features:unpack(r.features),v:r.v.map(BigInt),
    rows:r.rows.map(clause=>clause.map(BigInt))})));
  ensure(result.length===inputs.length&&expected.every((d,i)=>wire(d).join()===result[i].join()),'Lab challenge disagrees');
  return expected;
 }
 return {seen,receipt,check};
}
