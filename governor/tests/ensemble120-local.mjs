// Invoke the unmodified release Wasm in a minimal local IC host. No network or certificates.
import {IDL as I} from '@icp-sdk/core/candid';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {errors} from '../ensemble120/model.mjs';
import book from '../ensemble120/results.json' with {type:'json'};
import pin from '../ensemble120/manifest.json' with {type:'json'};
const wasm=read('deploy/ensemble120/ensemble120.wasm');
assert.equal(hash(wasm),pin.wasm);
const code=new WebAssembly.Module(wasm),anonymous=Buffer.from([4]),self=Buffer.from([0,0,0,0,0,0,0,7,1,1]);
let arg=Buffer.from(I.encode([],[])),output=[],done=false,leaf,count=0,stable=Buffer.alloc(0);
const mem=(p,n)=>Buffer.from(instance.exports.mem.buffer,Number(p),Number(n));
const copy=src=>(p,off,n)=>mem(p,n).set(src().subarray(Number(off),Number(off)+Number(n)));
const host=Object.fromEntries(WebAssembly.Module.imports(code).map(r=>[r.name,()=>{throw Error('Unexpected IC method '+r.name)}]));
Object.assign(host,{
 msg_caller_size:()=>BigInt(anonymous.length),msg_caller_copy:copy(()=>anonymous),
 canister_self_size:()=>BigInt(self.length),canister_self_copy:copy(()=>self),
 msg_arg_data_size:()=>BigInt(arg.length),msg_arg_data_copy:copy(()=>arg),
 msg_reply_data_append:(p,n)=>output.push(Buffer.from(mem(p,n))),msg_reply:()=>{assert(!done);done=true},
 trap:(p,n)=>{throw Error(mem(p,n).toString())},debug_print:(p,n)=>console.log(mem(p,n).toString()),
 time:()=>1798867000000000000n,performance_counter:()=>0n,canister_status:()=>1,is_controller:()=>0,
 certified_data_set:(p,n)=>{assert(!leaf);leaf=mem(p,n).toString('hex')},data_certificate_present:()=>0,
 stable64_size:()=>BigInt(stable.length/65536),stable64_grow:n=>{
  const before=stable.length/65536;
  stable=Buffer.concat([stable,Buffer.alloc(Number(n)*65536)]);return BigInt(before)
 },
 stable64_read:copy(()=>stable),stable64_write:(off,p,n)=>stable.set(mem(p,n),Number(off))
});
let instance;
const row=I.Vec(I.Int),grid=I.Vec(row);
const query=async(method,out,types=[],args=[])=>{
 // Each query starts from the same installed state. The IC discards query writes.
 leaf=null;stable=Buffer.alloc(0);arg=Buffer.from(I.encode([],[]));
 instance=new WebAssembly.Instance(code,{ic0:host});
 instance.exports.canister_init();
 assert.equal(leaf,pin.checkpoint);
 arg=Buffer.from(I.encode(types,args));output=[];done=false;
 instance.exports['canister_query '+method]();
 assert(done);count++;
 return I.decode([out],Buffer.concat(output))[0];
};
const num=v=>v.map(Number),nums=g=>g.map(num);
const c=await query('checkpoint',I.Record({wire:I.Text,proof:I.Opt(I.Vec(I.Nat8))}));
assert.equal(c.wire,read('build/120/expected.txt','utf8'));
assert.equal(hash(c.wire),pin.checkpoint);
assert.deepEqual(nums(await query('predictions',grid)),book.forecasts);
assert.deepEqual(nums(await query('backtest',grid)),book.summary);
for(const [i,f] of book.forecasts.entries()){
 assert.deepEqual(nums(await query('rationale',grid,[I.Nat],[BigInt(i)])),[...book.details[i],...book.evidence[i]]);
 for(const y of [f[10],f[8],f[9]+1])assert.deepEqual(num(await query('errors',row,[I.Nat,I.Int],[BigInt(i),BigInt(y)])),errors(f,y));
}
assert.deepEqual(await query('rationale',grid,[I.Nat],[18n]),[]);
for(const pair of [[18n,0n],[0n,-1n],[1n,9007199254740992n]])assert.deepEqual(await query('errors',row,[I.Nat,I.Int],pair),[]);
assert.equal((await query('checkpoint',I.Record({wire:I.Text}))).wire,c.wire);
console.log(count,'local Wasm queries verified. Checkpoint unchanged.');
