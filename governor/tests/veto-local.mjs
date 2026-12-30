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
const rev='2c2c7c99bd526d8c3da51df32aeeb977e852292d',d='build/19/test/';
mkdirSync(d,{recursive:true});
const mo=(src,name)=>execFileSync('moc',['--package','core',process.env.CORE,'--package','sha2','build/7/sha2.tar.gz-dir/src','--release','-o',d+name+'.wasm',src],{stdio:'inherit'});
mo('tests/VetoFixture.mo','fixture');
mo('tests/VetoFeed.mo','feed');
binary(rev);
const server=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
try{
 // Match the SSGI engine's subnet cost schedule in this local instance.
 const pic=await PocketIc.create(server.getUrl(),{application:[{state:{type:'new'},costSchedule:'Free'}]});
 try{
   const feed=await pic.createCanister(),fixture=await pic.createCanister(),canisterId=await pic.createCanister(),id=fixture.toText();
   for(const name of ['Archive','Decision','Receipt'])copyFileSync('build/19/'+name+'.mo',d+name+'.mo');
   write(d+'Veto.mo',read('veto/Veto.mo','utf8').replace('rrkah-fqaaa-aaaaa-aaaaq-cai',id));
   write(d+'Pins.mo','module { public let fit="test";public let sources:[Text]='+JSON.stringify([id,feed.toText()])+';public let profiles:[Text]='+JSON.stringify(Array(2).fill('fixture'))+'}');
   mo(d+'Veto.mo','veto');
   const t=1798655000;
   await pic.setTime(t*1000);
   await pic.installCode({canisterId:fixture,wasm:read(d+'fixture.wasm')});
   await pic.installCode({canisterId:feed,wasm:read(d+'feed.wasm')});
   await pic.installCode({canisterId,wasm:read(d+'veto.wasm')});
   const {Record,Vec,Nat,Nat64,Text}=IDL;
   const page=Record({issues:Vec(Text),skipped:Nat,late:Nat,cursor:Nat,items:Vec(Record({id:Nat64,instructions:Nat64,plan:Record({ai:Text,reason:Text,adopt:Text,pending:Text,reject:Text})}))});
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
     console.log(seconds,s.cursor,s.items.map(x=>[x.id,x.plan.ai]),s.issues);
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
   const rows=final.items.slice(1);
   assert.ok(rows.every(x=>x.instructions>0n));
   assert.deepEqual(rows.map(x=>x.plan.reason),['Cleared','Control risk','Smaller stage','Repeat test']);
   assert.deepEqual(rows.map(x=>x.plan.pending),['Waiting','Hold','Hold','Hold']);
   assert.deepEqual(rows.map(x=>x.plan.adopt),['Proceed','Hold','Hold','Hold']);
   assert.deepEqual(rows.map(x=>x.plan.reject),['Veto','Hold','Hold','Hold']);
   assert.deepEqual((await check(530)).items,final.items);
   console.log('Verified conditional veto, retained holds, closed proposal, missing evidence and duplicate handling.');
 }finally{await pic.tearDown()}
}finally{await server.stop()}
