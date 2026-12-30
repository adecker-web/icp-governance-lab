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
const rev='2c2c7c99bd526d8c3da51df32aeeb977e852292d',d='build/21/test/';
mkdirSync(d,{recursive:true});
const mo=(src,name)=>execFileSync('moc',['--package','core',process.env.CORE,'--package','sha2','build/7/sha2.tar.gz-dir/src','--release','-o',d+name+'.wasm',src],{stdio:'inherit'});
mo('tests/SgmFixture.mo','fixture');
binary(rev);
const server=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
try{
 // Match the SSGI engine's subnet cost schedule in this local instance.
 const pic=await PocketIc.create(server.getUrl(),{application:[{state:{type:'new'},costSchedule:'Free'}]});
 try{
   const fixture=await pic.createCanister(),canisterId=await pic.createCanister(),id=fixture.toText();
   for(const name of ['Receipt','Rules','Decision'])copyFileSync('build/21/'+name+'.mo',d+name+'.mo');
   const observer=read('sgm/GovernanceModel.mo','utf8').replace('rrkah-fqaaa-aaaaa-aaaaq-cai',id);
   const local=observer.slice(0,observer.indexOf('  func state()'))+
     '  func state():async* R.State{let reg:actor{read:shared query () -> async R.State}=actor("'+id+'");await reg.read() };\n'+
     observer.slice(observer.indexOf('  func isOpen('));
   write(d+'GovernanceModel.mo',local);
   write(d+'Pins.mo','module { public let fit="test";public let model="'+id+'";public let sources:[Text]='+JSON.stringify(Array(6).fill(id))+';public let profiles:[Text]='+JSON.stringify(Array(6).fill('fixture'))+'}');
   mo(d+'GovernanceModel.mo','sgm');
   const t=1798655000;
   await pic.setTime(t*1000);
   await pic.installCode({canisterId:fixture,wasm:read(d+'fixture.wasm')});
   await pic.installCode({canisterId,wasm:read(d+'sgm.wasm')});
   const {Record,Vec,Nat,Nat8,Nat64,Text,Bool}=IDL;
   const row=Record({id:Nat64,kind:Nat,at:Nat64,instructions:Nat64,call:Text});
   const page=Record({issues:Vec(Text),skipped:Nat,late:Nat,items:Vec(row)});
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
     console.log(seconds,s.skipped,s.items.map(x=>[x.id,x.call]),s.issues);
     assert.deepEqual(s.issues.filter(Boolean),[]);
     return s;
   }
   assert.equal((await check(1)).items[0].kind,0n);
   for(let t=31;t<430;t+=31)await check(t);
   const final=await check(470);
   const rows=final.items.filter(r=>r.kind===2n);
   assert.deepEqual(rows.map(x=>[Number(x.id),x.call]),[[101,'Proceed'],[103,'Hold'],[105,'Hold'],[106,'Hold'],[107,'Defer'],[108,'Hold'],[110,'Proceed']]);
   assert.equal(final.late,2n);assert.equal(final.skipped,1n);
   assert.ok(rows.every(r=>r.instructions===42n));
   assert.equal(final.items.filter(r=>r.kind===1n).length,3);
   assert.deepEqual((await check(550)).items,final.items);
   console.log('Passed open proposal, changed registry, mismatched action, closed vote, hold, deferral, duplicates and calibration isolation.');
 }finally{await pic.tearDown()}
}finally{await server.stop()}
