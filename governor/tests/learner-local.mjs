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
const rev='2c2c7c99bd526d8c3da51df32aeeb977e852292d',d='build/17/test/';
mkdirSync(d,{recursive:true});
const mo=(src,name)=>execFileSync('moc',['--package','core',process.env.CORE,'--package','sha2','build/7/sha2.tar.gz-dir/src','--release','-o',d+name+'.wasm',src],{stdio:'inherit'});
mo('tests/LearningFixture.mo','fixture');
binary(rev);
const server=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
try{
 // Match the SSGI engine's subnet cost schedule in this local instance.
 const pic=await PocketIc.create(server.getUrl(),{application:[{state:{type:'new'},costSchedule:'Free'}]});
 try{
   const fixture=await pic.createCanister(),canisterId=await pic.createCanister(),id=fixture.toText();
   for(const name of ['Archive','Model','Receipt','Replay','Rules'])copyFileSync('build/17/'+name+'.mo',d+name+'.mo');
   write(d+'Learner.mo',read('learning/Learner.mo','utf8').replace('rrkah-fqaaa-aaaaa-aaaaq-cai',id));
   write(d+'Pins.mo','module { public let fit="test";public let sources:[Text]='+JSON.stringify(Array(4).fill(id))+';public let profiles:[Text]='+JSON.stringify(Array(4).fill('fixture'))+'}');
   mo(d+'Learner.mo','learner');
   const t=1798655000;
   await pic.setTime(t*1000);
   await pic.installCode({canisterId:fixture,wasm:read(d+'fixture.wasm')});
   await pic.installCode({canisterId,wasm:read(d+'learner.wasm')});
   const {Record,Vec,Nat,Nat64,Text}=IDL;
   const page=Record({issues:Vec(Text),releases:Nat,items:Vec(Record({id:Nat64,kind:Nat,chance:Nat,used:Vec(Nat64)}))});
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
     console.log(seconds,s.releases,s.items.map(x=>[x.kind,x.id,x.chance,Array.from(x.used)]),s.issues);
     assert.deepEqual(s.issues.filter(Boolean),[]);
     return s;
   }
   assert.equal((await check(1)).items.length,1);
   const first=await check(50);
   assert.equal(first.items[1].chance,140n);
   const week=604800;
   assert.equal((await check(week)).releases,0n);
   assert.equal((await check(week+390)).releases,0n);
   const after=await check(week+980);
   assert.equal(after.releases,1n);
   assert.equal(after.items[2].kind,2n);
   const second=await check(week+1610);
   assert.equal(second.releases,1n);
   assert.equal(second.items[1].chance,140n);
   assert.equal(second.items[3].chance,133n);
   assert.deepEqual(Array.from(second.items[3].used),[101n]);
   console.log('Delayed follow-up, coverage hold, one learned outcome and unchanged first forecast verified in isolation.');
 }finally{await pic.tearDown()}
}finally{await server.stop()}
