import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import {digest} from '../economics/format.mjs';
import {teams,peer,expected,alteredMask,evidence} from '../swarm41/dockets.mjs';
import workers from '../swarm41/workers.json' with {type:'json'};
const blob=IDL.Vec(IDL.Nat8);
export const encode=v=>Buffer.from(IDL.encode([blob],[v]));
export const unpack=b=>Buffer.from(IDL.decode([blob],b)[0]);
export async function worker(t){
 const name=teams[t].name,src=read('deploy/departments41/'+name+'.wasm');
 assert.equal(await digest(src),workers.modules[name]);
 const wasm=new WebAssembly.Module(src);
 const allowed=['msg_arg_data_size','msg_arg_data_copy','msg_reply','msg_reply_data_append'];
 assert.ok(WebAssembly.Module.imports(wasm).every(x=>allowed.includes(x.name)));
 let input,output,replies=0;
 const mem=()=>Buffer.from(instance.exports.memory.buffer);
 const instance=new WebAssembly.Instance(wasm,{ic0:{
   msg_arg_data_size:()=>input.length,
   msg_arg_data_copy:(d,s,n)=>{assert.ok(s+n<=input.length);input.copy(mem(),d,s,s+n)},
   msg_reply_data_append:(d,n)=>output.push(Buffer.from(mem().subarray(d,d+n))),
   msg_reply:()=>{replies++}
 }});
 return (name,arg)=>{
   input=arg;output=[];replies=0;instance.exports['canister_query '+name]();
   assert.equal(replies,1);return Buffer.concat(output);
 };
}
if(process.argv[1].endsWith('departments41.mjs')){
 assert.equal(await digest(Buffer.from(JSON.stringify(evidence())+'\n')),workers.material);
 const w=await Promise.all(teams.map((t,i)=>worker(i)));
 const packet=Buffer.alloc(55296);
 for(let i=0;i<packet.length;i++)packet[i]=(i*67+i%21)%256;
 const claims=Buffer.alloc(64);
 expected.forEach((v,i)=>claims.writeUInt16LE(v^alteredMask[i],2*i));
 for(const [j,t] of teams.entries()){
   const run=w[j],one=unpack(run('review',encode(packet))),two=unpack(run('challenge',encode(claims)));
   for(const r of [one,two]){
     assert.equal(r.length,652);assert.equal(r.readUInt32LE(),j);
     assert.equal(r.readUInt16LE(650),4100);
   }
   assert.equal(one.readUInt32LE(4),1);assert.equal(two.readUInt32LE(4),2);
   assert.equal(two.readUInt16LE(648),0);
   let m=0,n=0;
   for(let k=t.start/32;k<(t.start+t.count)/32;k++){m|=1<<k;n|=1<<peer(k)}
   for(let i=0;i<32;i++){
     assert.equal(one.readUInt16LE(8+i*2),expected[i]&m);
     assert.equal(two.readUInt16LE(8+i*2),alteredMask[i]&n);
   }
   for(const method of ['review','challenge']){
     for(const b of [Buffer.alloc(0),encode(Buffer.from([42])),Buffer.alloc(method==='review'?55308:74)]){
       assert.equal(unpack(run(method,b)).length,0);
     }
   }
   const other=Buffer.from(claims);other[1]^=2;
   assert.equal(unpack(run('challenge',encode(other))).readUInt16LE(648),j===2?1:0);
 }
 console.log('All seven Wasm departments verified, including malformed messages and the 16 dual assignments.');
}
