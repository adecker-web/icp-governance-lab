// Compile a test copy with strictly local actors. Only the source addresses,
// expected fixture profile and the NNS address change. No deployment or keys.
import {PocketIc,PocketIcServer} from '@dfinity/pic';
import {IDL} from '@icp-sdk/core/candid';
import {Cbor} from '@icp-sdk/core/agent';
import {readFileSync as read,writeFileSync as write,copyFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {binary} from '../differential/runtime.mjs';
const rev='2c2c7c99bd526d8c3da51df32aeeb977e852292d',d='build/20/test/';
mkdirSync(d,{recursive:true});
const mo=(src,name)=>execFileSync('moc',['--package','core',process.env.CORE,'--package','sha2','build/7/sha2.tar.gz-dir/src','--release','-o',d+name+'.wasm',src],{stdio:'inherit'});
mo('tests/QuorumFixture.mo','fixture');
mo('tests/QuorumFeed.mo','feed');
binary(rev);
const server=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
try{
 // Match the SSGI engine's subnet cost schedule in this local instance.
 const pic=await PocketIc.create(server.getUrl(),{application:[{state:{type:'new'},costSchedule:'Free'}]});
 try{
   const feed=await pic.createCanister(),fixture=await pic.createCanister(),canisterId=await pic.createCanister(),id=fixture.toText();
   for(const name of ['Archive','Decision','Receipt','Record','Trained'])copyFileSync('build/20/'+name+'.mo',d+name+'.mo');
   write(d+'Quorum.mo',read('quorum/Quorum.mo','utf8').replace('rrkah-fqaaa-aaaaa-aaaaq-cai',id));
   write(d+'Pins.mo','module { public let fit="test";public let sources:[Text]='+JSON.stringify([feed.toText(),feed.toText(),id,id,id,id,id])+';public let profiles:[Text]='+JSON.stringify(Array(7).fill('fixture'))+'}');
   mo(d+'Quorum.mo','quorum');
   const t=1798655000;
   await pic.setTime(t*1000);
   await pic.installCode({canisterId:fixture,wasm:read(d+'fixture.wasm')});
   await pic.installCode({canisterId:feed,wasm:read(d+'feed.wasm')});
   await pic.installCode({canisterId,wasm:read(d+'quorum.wasm')});
   const {Record,Vec,Nat,Nat8,Nat64,Text,Bool}=IDL;
   const row=Record({id:Nat64,kind:Nat,at:Nat64,decision:Nat64,instructions:Nat64,seed:Vec(Nat8),
     seals:Vec(Vec(Nat8)),plan:Record({call:Text,strict:Text,reason:Text,votes:Vec(Bool),members:Vec(Nat),approvals:Nat})});
   const page=Record({issues:Vec(Text),skipped:Nat,late:Nat,cursor:Nat,hidden:Nat,items:Vec(row)});
   const query=(method,arg=IDL.encode([],[]))=>pic.queryCall({canisterId,method,arg});
   async function check(seconds){
     // Let timers and inter-canister callbacks complete. Supply the locally
     // issued witness via PocketIC's mock HTTP interface. No real HTTP post.
     for(let i=0;i<5;i++){
       await pic.setTime((t+seconds+i*6)*1000);
       await pic.tick(26);
       for(const req of await pic.getPendingHttpsOutcalls()){
         assert.match(req.url,/^https:\/\/icp-api\.io\/api\/v3\/canister\//);
         const arg=await query('witness');
         const body=Cbor.encode({status:'replied',reply:{arg}});
         await pic.mockPendingHttpsOutcall({requestId:req.requestId,subnetId:req.subnetId,response:{type:'success',statusCode:200,headers:[],body}});
         await pic.tick(8);
       }
     }
     const [s]=IDL.decode([page],await query('snapshot',IDL.encode([Nat],[0n])));
     console.log(seconds,s.cursor,s.items.map(x=>[x.id,x.plan.call]),s.issues);
     assert.deepEqual(s.issues.filter(Boolean),[]);
     return s;
   }
   assert.equal((await check(1)).items.length,1);
   for(const step of [50,83,116,149,182])await check(step);
   const final=await check(215);
   assert.equal(final.cursor,8n);
   assert.equal(final.late,1n);
   assert.equal(final.skipped,1n);
   assert.deepEqual(final.items.map(x=>x.id),[0n,101n,103n,104n,105n]);
   assert.equal(final.hidden,4n);
   for(const x of final.items.slice(1)){
     assert.equal(x.kind,1n);
     assert.ok(x.instructions>0n&&x.seals.length===7&&x.seals.every(h=>h.length===32));
     assert.equal(x.seed.length,0);assert.equal(x.plan.votes.length,0);
     assert.equal(x.plan.call,'');assert.equal(x.decision,0n);
   }
   for(const step of [280,320,360,400])await check(step);
   const done=await check(460);
   assert.equal(done.hidden,0n);assert.equal(done.items.length,9);
   assert.deepEqual(done.items.slice(0,5),final.items);
   const reveals=done.items.slice(5).sort((a,b)=>Number(a.id-b.id));
   for(const [i,x] of reveals.entries()){
     assert.equal(x.id,final.items[i+1].id);
     assert.deepEqual(x.seals,final.items[i+1].seals);
     assert.equal(x.seed.length,32);assert.equal(x.kind,2n);
     assert.equal(x.decision,BigInt(t+270));assert.ok(x.at>=x.decision);
     assert.equal(x.plan.votes.length,7);assert.equal(x.plan.approvals,7n);
     assert.ok(!x.plan.members.includes(BigInt(x.seed[0]%8)));
   }
   assert.deepEqual(reveals.map(x=>x.plan.reason),['Threshold met','Safety stop','Missing evidence','Safety stop']);
   assert.deepEqual(reveals.map(x=>x.plan.strict),['Defer','Hold','Hold','Hold']);
   assert.deepEqual((await check(560)).items,done.items);
   console.log('Verified commit before reveal, preserved votes, seven seats, missing and failed tests, closed vote and duplicate.');
 }finally{await pic.tearDown()}
}finally{await server.stop()}
