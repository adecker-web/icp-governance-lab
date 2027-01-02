// Invoke the unmodified release Wasm in a minimal local IC host. No network or certificates.
import {IDL as I} from '@icp-sdk/core/candid';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import book from '../watch125/results.json' with {type:'json'};
import pin from '../watch125/manifest.json' with {type:'json'};
const wasm=read('deploy/watch125/watch125.wasm');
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
assert.equal(c.wire,read('build/125/expected.txt','utf8'));
assert.equal(hash(c.wire),pin.checkpoint);
assert.deepEqual(nums(await query('scores',grid)),book.summary);
for(const w of [0,1,900,3900,4000,10200])for(const b of [0,300,854])for(const t of [0,1,3598,3599]){
 const args=[w,b,600,t].map(BigInt);
 const count=Math.max(0,Math.min(3600,w-b-600));
 assert.deepEqual(num(await query('compare',row,args.map(()=>I.Int),args)),[count,Number(t+b+600<w)]);
}
for(const a of [[1n,0n,0n,-1n],[1n,-1n,0n,0n],[1n,0n,0n,3600n],[2n**60n,0n,0n,0n]])
 assert.deepEqual(await query('compare',row,Array(4).fill(I.Int),a),[]);
for(const [j,expected] of [book.files,book.tests,book.paths,book.extra,[]].entries()){
 assert.deepEqual(nums(await query('reviews',grid,[I.Nat],[BigInt(j)])),expected);
 for(const i of [0,1,Math.floor(expected.length/2),Math.max(0,expected.length-1),expected.length,2**40])
  assert.deepEqual(num(await query('example',row,[I.Nat,I.Nat],[BigInt(j),BigInt(i)])),expected[i]??[]);
}
assert.equal((await query('checkpoint',I.Record({wire:I.Text}))).wire,c.wire);
// Motoko also exports fixed GC and upgrade runtime entry points.
const names=WebAssembly.Module.exports(code).map(e=>e.name);
assert.deepEqual(names.filter(n=>/^canister_(update|composite_query|heartbeat|global_timer)/.test(n)).sort(),[
 'canister_update @motoko_async_stabilization','canister_update __motoko_stabilize_before_upgrade',
 'canister_update @motoko_async_destabilization','canister_update __motoko_destabilize_after_upgrade',
 'canister_global_timer','canister_update __motoko_async_helper','canister_update __motoko_gc_trigger'
].sort());
assert.deepEqual(names.filter(n=>n.startsWith('canister_query ')).sort(),
 ['__motoko_runtime_information','checkpoint','compare','example','reviews','scores'].map(s=>'canister_query '+s));
console.log(count,'local Wasm queries verified. Checkpoint unchanged.');
