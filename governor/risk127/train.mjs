import {inputs,prompts} from './inputs.mjs';
import f from './features.json' with {type:'json'};
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.deepEqual(f.prompts,prompts.map(hash));
const hidden=Buffer.from(f.x,'base64');
const ref=inputs.filter(p=>p.split==='fit');
assert.equal(ref.length,86);
assert(ref.every(p=>p.id<143000));
const code=readFileSync('build/127/fit.wasm'),mod=new WebAssembly.Module(code);
assert.deepEqual(WebAssembly.Module.imports(mod),[]);
const records=[];
for(const bits of [4,8])for(const mode of [0]){
 const data=Buffer.alloc(3888+86*2308);
 Buffer.from(f['q'+bits],'base64').copy(data);
 for(const [i,p] of ref.entries()){
  const start=prompts.indexOf(p.prompts[mode])*2304;
  hidden.copy(data,3888+i*2308,start,start+2304);
  data.writeUInt32LE(p.role,3888+i*2308+2304);
 }
 writeFileSync('build/127/data'+bits+'.bin',data);
 const native=execFileSync('build/127/fit',[String(bits)],{input:data});
 const fresh=()=>{
  const x=new WebAssembly.Instance(mod).exports;
  assert.equal(x.bytes(),data.length);assert.equal(x.size(),9316);
  new Uint8Array(x.memory.buffer,x.buffer(),x.bytes()).set(data);
  assert.equal(x.start(bits),1);return x;
 };
 const save=x=>Buffer.from(new Uint8Array(x.memory.buffer,x.checkpoint(),x.size()));
 let x=fresh(),snapshot;
 assert.equal(x.epoch(1),0);
 for(let e=0;e<32;e++){
  assert.equal(x.epoch(e),e+1);assert.equal(x.epoch(e),e+1);
  if(e===15){
   snapshot=save(x);x=fresh();
   new Uint8Array(x.memory.buffer,x.checkpoint(),x.size()).set(snapshot);
  }
 }
 assert.equal(x.epoch(32),32);assert(save(x).equals(native));
 assert(Array.from(new Float32Array(native.buffer,native.byteOffset+4,2328)).every(Number.isFinite));
 records.push({bits,mode,fit:hash(data),mid:hash(snapshot),end:hash(native),weights:native.toString('base64')});
 console.log('Native and restored Wasm agree',bits,mode,hash(native));
}
writeFileSync('build/127/adapter.json',JSON.stringify({wasm:hash(code),records})+'\n');
