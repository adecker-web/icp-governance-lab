// Offline correctness only. Emulates the calls used by this kernel and never reports cost.
import assert from 'node:assert/strict';
export function host(){
 let instance,stable,args,output;
 const mem=()=>Buffer.from(instance.exports.memory.buffer);
 const ic0={
  stable64_size:()=>BigInt(stable.length/65536),
  stable64_grow:n=>{assert.equal(stable.length,0);stable=Buffer.alloc(Number(n)*65536);return 0n},
  stable64_write:(a,b,n)=>mem().copy(stable,Number(a),Number(b),Number(b+n)),
  stable64_read:(a,b,n)=>stable.copy(mem(),Number(a),Number(b),Number(b+n)),
  msg_arg_data_size:()=>args.length,msg_arg_data_copy:(a,b,n)=>args.copy(mem(),a,b,b+n),
  msg_reply_data_append:(a,n)=>output.push(mem().subarray(a,a+n)),msg_reply:()=>{},
  performance_counter:()=>0n
 };
 function load(wasm,entry){
  instance=new WebAssembly.Instance(new WebAssembly.Module(wasm),{ic0});
  instance.exports[entry]();
 }
 return {createCanister:()=>null,tearDown:()=>{},
  installCode:({wasm})=>{stable=Buffer.alloc(0);load(wasm,'canister_init')},
  upgradeCanister:({wasm})=>load(wasm,'canister_post_upgrade'),
  updateCall:({arg,method})=>{
   args=arg;output=[];instance.exports['canister_update '+method]();return Buffer.concat(output);
  }};
}
