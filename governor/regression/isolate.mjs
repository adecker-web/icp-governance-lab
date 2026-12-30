// Runs only bounded modules emitted by our local C++ generator, inside a disposable worker.
import {parentPort} from 'node:worker_threads';
import assert from 'node:assert/strict';
parentPort.on('message',({raw,old,next,tests})=>{
 const b=Buffer.from(raw);let p=0;
 for(const x of tests){
  const k=b[p],size=b.readUInt32LE(p+1),before=b[p+5],after=b[p+6],len=b.readUInt32LE(p+7);p+=11;
  assert.deepEqual({k,size,before,after},x);
  const wasm=b.subarray(p,p+len);p+=len;
  const module=new WebAssembly.Module(wasm);
  assert.deepEqual(WebAssembly.Module.imports(module),[{module:'ic0',name:'msg_reply',kind:'function'}]);
  const entries=WebAssembly.Module.exports(module),functions=entries.filter(x=>x.kind==='function');
  const counts=[0,0,0,functions.length,entries.length,functions.reduce((s,x)=>s+x.name.slice(15).length,0)];
  let q=8;
  function leb(){let z=0,f=1;for(let j=0;j<5;j++){const m=wasm[q++];z+=f*(m&127);if(m<128)return z;f*=128}throw Error('Invalid size')}
  while(q<wasm.length){
   const key=wasm[q++],length=leb(),end=q+length;
   if(key===6)counts[0]=leb();
   if(key===3)counts[1]=leb();
   if(key===0)counts[2]++;
   q=end;
  }
  assert.equal(q,wasm.length);assert.equal(counts[k],size);
  for(const [caps,expected] of [[old,before],[next,after]]){
   const fail=counts.findIndex((n,i)=>Number(caps[i])>0&&n>Number(caps[i]))+1;
   assert.equal(fail,expected);
   if(fail)continue;
   let calls=0;
   const instance=new WebAssembly.Instance(module,{ic0:{msg_reply(){calls++}}});
   instance.exports[functions[0].name]();
   assert.equal(calls,1);
  }
 }
 assert.equal(p,b.length);
 parentPort.postMessage(tests.length);
});
