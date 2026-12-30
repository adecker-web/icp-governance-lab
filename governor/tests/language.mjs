// Execute the production Wasm with only its eight IC imports. The simulated counter
// forces 10-token chunks. It is NOT the source of live performance measurements.
import {readFileSync as read} from 'node:fs';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import {ID} from '../specialist/api.mjs';
const principal=Principal.fromText(process.env.SPECIALIST_ID||ID).toUint8Array();
let mem,buf=()=>Buffer.from(mem.buffer),arg,out=[],count=0n,who=Principal.anonymous().toUint8Array();
const m=new WebAssembly.Instance(new WebAssembly.Module(read('build/language.wasm')),{ic0:{
 msg_caller_size:()=>who.length,msg_caller_copy:d=>buf().set(who,d),
 msg_arg_data_size:()=>arg.length,msg_arg_data_copy:d=>buf().set(arg,d),msg_reply_data_append:(o,n)=>out.push(Buffer.from(buf().subarray(o,o+n))),msg_reply:()=>{},
 trap:(d,n)=>{throw Error(buf().subarray(d,d+n).toString())},performance_counter:()=>count+=1000000000n}});
const e=m.exports;mem=e.memory;e.canister_init();
assert.throws(()=>e['canister_update begin'](),/invalid request/);
assert.throws(()=>e['canister_update advance'](),/invalid request/);
who=principal;
const examples=read('build/p5/check.tsv','utf8').trimEnd().split('\n');
for(const row of ['\t\t',...examples]){
 const [expected,a,b]=row.split('\t');arg=Buffer.from(IDL.encode([IDL.Text,IDL.Text],[a,b]));
 let result;
 for(let step=0;step<24;step++){
   out=[];count=0n;e[step?'canister_update advance':'canister_update begin']();
   result=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
   if(result[1])break;
 }
 assert.ok(result[1]&&result[10]>1);
 if(expected)assert.equal([...result.subarray(4,7)].join(' '),expected);
 else assert.match(result.subarray(21).toString(),/Prevent future system crashes/);
}
console.log('Wasm checks passed. Anonymous writes rejected, full-vocabulary generation and 13 synthetic cases. Heap bytes',mem.buffer.byteLength);
