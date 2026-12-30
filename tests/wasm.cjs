// Executes the same module in V8. Mocked host functions cannot measure IC instructions.
const fs=require('fs'),assert=require('node:assert/strict');
let arg,buf,mem,admin=true;
let imports={
 msg_caller_size:()=>2,msg_caller_copy:p=>{mem()[p]=1;mem()[p+1]=2},is_controller:()=>+admin,
 time:()=>1798605000000000000n,performance_counter:()=>0n,trap:()=>{throw Error("trap")},
 msg_arg_data_size:()=>arg.length,msg_arg_data_copy:(p,o,n)=>arg.copy(mem(),p,o,o+n),
 msg_reply_data_append:(p,n)=>buf.push(Buffer.from(mem().subarray(p,p+n))),msg_reply:()=>{}
};
const wasm=fs.readFileSync("build/trainer.wasm");
const e=new WebAssembly.Instance(new WebAssembly.Module(wasm),{ic0:imports}).exports;
mem=()=>Buffer.from(e.memory.buffer);
function call(name,...a){
 arg=Buffer.alloc(26);arg.write("DIDL\0\4yyyy",0,"latin1");
 if(Buffer.isBuffer(a[0])){let b=a[0];arg=Buffer.concat([Buffer.from([68,73,68,76,1,109,123,1,0,b.length]),b])}
 else a.forEach((v,i)=>arg.writeUInt32LE(v,10+4*i));
 buf=[]; e['canister_'+name]();let r=Buffer.concat(buf);let i=7;
 while(r[i++]&128){} return JSON.parse(r.subarray(i));
}
if (e.canister_post_upgrade) {
  e.canister_post_upgrade();
  const saved=call('query status');
  assert.equal(saved.last.fp,2297676983);
  assert.equal(saved.runner_disabled,true);
  const review=call("query review");
  assert.equal(review.decision,'abstain');
  assert.equal(review.mainnet_paid,288);
  console.log({saved,review});
}
let reset=()=>call("update run",0,64,0,0);
admin=false;assert.equal(reset().error,'forbidden');admin=true;
assert.equal(reset().fp,905876499); assert.ok(call("update run",1,64,1,2).error);
let pre=call("update run",1,64,0,6980);assert.equal(pre.fp,2054728247);
let last=call("update run",2,64,6980,2420);assert.equal(last.fp,2297676983);
let pred=call('query forecast');assert.equal(pred.length,108);
let t=JSON.parse(fs.readFileSync('data/test.json'));
function encode(x){
 let b=Buffer.alloc(100);x.forEach((field,i)=>[field.length,...field].forEach((v,j)=>b.writeUInt16LE(v,i*50+2*j)));return b
}
assert.equal(pred[0],call('query classify',encode(t[0].x)).historical_adopt_score_ppm);
assert.ok(call('query classify',Buffer.alloc(100)).error);
assert.equal(call('query status').last.steps,2420);
assert.ok(call('update seal').runner_disabled);assert.ok(call('query status').runner_disabled);
console.log(JSON.stringify({pre,last,forecast_cases:pred.length}));
console.log('Wasm matches native fingerprints, replay guard, seal and field checks passed.');
