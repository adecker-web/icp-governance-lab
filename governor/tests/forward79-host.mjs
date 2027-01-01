// Deterministic local host for the exact observer Wasm. No network or signing.
// Only emulate the IC calls used on this path. Production certificates are tested separately.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {Cbor} from '@icp-sdk/core/agent';
import {hash} from '../forward79/io.mjs';
import {replay,grade} from '../forward79/ledger.mjs';
import {prior} from '../forward79/model.mjs';
import {wire,concat,sized} from '../transitions77/wire.mjs';
import pins from '../forward79/manifest.json' with {type:'json'};
import opening from '../forward79/opening.json' with {type:'json'};
const wasm=read('deploy/forward79/forward79.wasm');
assert.equal(hash(wasm),pins.wasm);
const mod=new WebAssembly.Module(wasm);
const {Record,Vec,Nat,Nat8,Nat64,Int32,Text,Opt,Variant,Float64}=IDL;
const enc=(t,v)=>Buffer.from(IDL.encode([t],[v])),empty=Buffer.from(IDL.encode([],[]));
const self=Buffer.from(Principal.fromText(opening.id).toUint8Array());
const t=1798776000,ns=n=>BigInt(n)*1000000000n;
let clock=ns(t),alarm=0n,stable=Buffer.alloc(0),root,packet,input=empty,caller=self,out=[],query=false;
let replyTo=null;
const batch=[],span=(i,n)=>Buffer.from(api.mem.buffer,Number(i),Number(n)),copy=buf=>(d,s,n)=>span(d,n).set(buf.subarray(Number(s),Number(s+n)));
const zero=d=>span(d,16).fill(0),ignore=()=>{};
const instance=new WebAssembly.Instance(mod,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},performance_counter:()=>0n,
 canister_self_size:()=>BigInt(self.length),canister_self_copy:copy(self),canister_status:()=>1,is_controller:()=>0,
 msg_caller_size:()=>BigInt(caller.length),msg_caller_copy:(...args)=>copy(caller)(...args),
 msg_cycles_available128:zero,msg_cycles_refunded128:zero,msg_cycles_accept128:(a,b,d)=>zero(d),msg_deadline:()=>0n,
 data_certificate_present:()=>Number(query),data_certificate_size:()=>32n,
 data_certificate_copy:(...args)=>copy(root)(...args),certified_data_set:(d,n)=>{root=Buffer.from(span(d,n))},
 msg_reply_data_append:(d,n)=>out.push(Buffer.from(span(d,n))),msg_reply:()=>{if(replyTo)batch.push({...replyTo,reply:Buffer.concat(out)})},
 call_new:(p,n,m,k,ok,a,err,e)=>{packet={parent:replyTo,target:Buffer.from(span(p,n)),method:span(m,k).toString(),ok,a,err,e,args:[]}},
 call_data_append:(d,n)=>packet.args.push(Buffer.from(span(d,n))),call_perform:()=>{batch.push(packet);return 0},
 call_with_best_effort_response:ignore,call_cycles_add128:ignore,call_on_cleanup:ignore,
 msg_arg_data_size:()=>BigInt(input.length),msg_arg_data_copy:(...args)=>copy(input)(...args),
 msg_reject_code:()=>0,msg_reject_msg_size:()=>0n,msg_reject_msg_copy:ignore,
 msg_reject:(d,n)=>{throw Error(span(d,n).toString())},debug_print:(d,n)=>console.log(span(d,n).toString()),
 trap:(d,n)=>{throw Error(span(d,n).toString())},
 stable64_size:()=>BigInt(stable.length/65536),
 stable64_grow:n=>{const old=stable.length/65536;assert.ok(n<1000n);stable=Buffer.concat([stable,Buffer.alloc(Number(n)*65536)]);return BigInt(old)},
 stable64_write:(d,s,n)=>span(s,n).copy(stable,Number(d)),stable64_read:(...args)=>copy(stable)(...args)
}});
const api=instance.exports;
const info=Record({id:Opt(Record({id:Nat64})),status:Int32,topic:Int32,
 proposal_timestamp_seconds:Nat64,deadline_timestamp_seconds:Opt(Nat64),
 decided_timestamp_seconds:Nat64,executed_timestamp_seconds:Nat64,failed_timestamp_seconds:Nat64,
 proposal:Opt(Record({action:Opt(Variant({ExecuteNnsFunction:Record({nns_function:Int32,payload:Vec(Nat8)}),
 UpdateStandardEngineReplicaVersion:Record({old_replica_version_id:Opt(Text),new_replica_version_id:Opt(Text),deployment_progress:Opt(Float64)})}))}))});
const pid=i=>Principal.fromUint8Array(Uint8Array.of(i,3,7,1));
const guest=Record({subnet_id:IDL.Principal,replica_version_id:Text});
const membership=Record({subnet_id:IDL.Principal,node_ids_add:Vec(IDL.Principal),node_ids_remove:Vec(IDL.Principal)});
const subnet=pid(8),old='a'.repeat(40),next='b'.repeat(40);
function action(i){
 if(i===3||i===5)return {UpdateStandardEngineReplicaVersion:{old_replica_version_id:[old],new_replica_version_id:[next],deployment_progress:[0.525]}};
 const swap=i===1||i===2;
 const body=swap?enc(membership,{subnet_id:subnet,node_ids_add:[pid(i+2)],node_ids_remove:[pid(i)]}):enc(guest,{subnet_id:subnet,replica_version_id:next});
 return {ExecuteNnsFunction:{nns_function:swap?31:11,payload:body}};
}
const startId=145778;
function feed(){
 const now=Number(clock/1000000000n);
 return [5,4,3,2,1,0].map(i=>{
  const filed=t+[-600,10,11,12,13,605600][i],decided=filed+(i===4?1:i===0?5:300);
  const closed=now>=decided;
  return {id:[{id:BigInt(startId+i)}],topic:9,status:closed?4:1,proposal_timestamp_seconds:BigInt(filed),
   deadline_timestamp_seconds:[BigInt(filed+86400)],decided_timestamp_seconds:closed?BigInt(decided):0n,
   executed_timestamp_seconds:closed?BigInt(decided):0n,failed_timestamp_seconds:0n,proposal:[{action:[action(i)]}]};
 }).filter(x=>x.proposal_timestamp_seconds<=now);
}
const large=n=>{const a=[];while(n>127n){a.push(128+Number(n%128n));n/=128n}return Buffer.from([...a,Number(n)])};
let walked=0;
function registry(bytes){
 const key=wire(bytes).str(2),after=clock>ns(t+500);
 const requested=wire(bytes).one(1);
 // One newer record per key falls beyond the deadline. Require a versioned retry.
 if(after&&requested){assert.equal(wire(requested).num(1),44);walked++}
 const beyond=after&&!requested;
 let value;
 if(key==='standard_engine_replica_version'){
  const f=Buffer.alloc(8);f.writeDoubleLE(beyond?1:0.525);
  value=concat(sized(1,Buffer.from(next)),sized(2,Buffer.from(old)),25,f);
 }else{
  assert.equal(key,'subnet_record_'+subnet.toText());
  value=concat(...(after&&!beyond?[3,4]:[1,2]).map(i=>sized(3,pid(i).toUint8Array())),sized(9,Buffer.from(next)));
 }
 return concat(16,beyond?45:after?42:40,sized(3,value),40,large(ns(t+(beyond?173000:after?400:-10))));
}
function respond(method,b){
 switch(method){
  case 'list_proposals':{
   const proposals=feed();
   for(const p of proposals){
    const fn=p.proposal[0].action[0].ExecuteNnsFunction;
    if(fn)fn.payload=new Uint8Array();
   }
   return enc(Record({proposal_info:Vec(info)}),{proposal_info:proposals});
  }
  case 'get_proposal_info':{
   const [n]=IDL.decode([Nat64],b);
   return enc(Opt(info),feed().filter(x=>x.id[0].id===n));
  }
  case 'get_value':return registry(b);
  case 'http_request':{
   const arg=enc(Vec(Nat8),root),body=Cbor.encode({status:'replied',reply:{arg}});
   return enc(Record({status:Nat,headers:Vec(Record({name:Text,value:Text})),body:Vec(Nat8)}),{status:200n,headers:[],body});
  }
  default:throw Error('Unexpected call '+method);
 }
}
function step(seconds){
 clock=ns(t+seconds);
 for(let j=0;j<160;j++){
  input=empty;caller=self;out=[];query=false;replyTo=null;
  if(batch.length){
   const p=batch.shift(),b=Buffer.concat(p.args);
   if(!p.reply&&p.target.equals(self)){
    replyTo=p;
    input=b;api['canister_update '+p.method]();continue;
   }else{caller=p.target;replyTo=p.parent;input=p.reply??respond(p.method,b)}
   api.table.get(p.ok)(p.a);
  }else if(alarm&&alarm<=clock){alarm=0n;api.canister_global_timer()}
  else return;
 }
 throw Error('Timer did not settle');
}
async function snapshot(){
 const before=Buffer.from(new Uint8Array(api.mem.buffer));
 replyTo=null;query=true;input=empty;out=[];caller=self;
 api['canister_query snapshot']();
 const [x]=IDL.decode([Record({wire:Text,clock:Nat,note:Text,scans:Nat,stored:Nat})],Buffer.concat(out));
 assert.equal(x.note,'');
 Buffer.from(api.mem.buffer).set(before);
 const r=await replay(x.wire,Number(x.clock));
 assert.equal(r.root,root.toString('hex'));
 return {...r,stored:Number(x.stored),size:x.wire.length};
}
api.canister_init();
step(3);step(7);step(18);step(50);step(57);
const initial=await snapshot();
console.log('Local observer',initial.rows.map(x=>x.id),initial.skips.map(x=>x.reason),initial.stored);
assert.equal(initial.stored,2);
assert.deepEqual(initial.rows.map(x=>x.k),[3,3,1]);
assert.equal(initial.skips[0].reason,'decided');
assert.deepEqual(initial.rows[1].local,[startId+1]);
step(600);step(173400);
const early=await snapshot();assert.ok(early.rows.every(r=>!r.field&&!r.timing));
step(173470);
const field=await snapshot();assert.ok(field.rows.every(r=>r.field&&!r.timing));
assert.deepEqual(field.rows.map(r=>r.field.miss),[1,1,0]);
assert.equal(walked,3);assert.ok(field.rows.every(r=>r.field.version===42));
step(605500);step(605640);step(605650);
const ended=await snapshot();
const result=grade(ended,[{time:t+57,size:initial.size}]);
assert.equal(result.field.n,3);assert.equal(result.timing.n,3);
assert.deepEqual(result.paired,{n:1,single:0,sequence:1});
assert.equal(ended.rows.length,4);
assert.equal(ended.rows.at(-1).k,1);assert.ok(ended.rows.at(-1).p[0]>prior(1)[0]&&ended.rows.at(-1).p[4]<prior(1)[4]);
console.log('Synthetic only · 3 early issues, 1 skip, 3 historical reads, 48h and 7d labels, later rollout',prior(1),'→',ended.rows.at(-1).p);
