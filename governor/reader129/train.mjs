import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {engine,fit,sparse,width} from './match.mjs';
import {prompts} from './inputs.mjs';
import assert from 'node:assert/strict';
const hash=b=>createHash('sha256').update(b).digest('hex');
export function learn(d,record,check=false){
 assert.deepEqual(record.prompts,prompts(d).map(hash));
 assert.equal(record.model,JSON.parse(read(new URL('../select88/basis.json',import.meta.url))).root);
 const rows=engine(d,record).training();
 const input=Buffer.concat([Buffer.from(Int32Array.of(rows.length).buffer),...rows.map(t=>Buffer.from(t.buffer))]);
 const models=[sparse,width].map(n=>fit(rows,n));
 const expected=Buffer.from(Int32Array.from(models.flat()).buffer);
 if(check){
  const native=execFileSync('build/129/kernel',{input});
  assert(native.equals(expected),'native training differs');
  const wasm=read('build/129/kernel.wasm'),module=new WebAssembly.Module(wasm);
  assert.deepEqual(WebAssembly.Module.imports(module),[]);
  const m=new WebAssembly.Instance(module).exports;
  assert.equal(m.learn(0,width),-1);assert.equal(m.learn(641,width),-1);
  new Uint8Array(m.memory.buffer,m.input(),input.length-4).set(input.subarray(4));
  for(const model of models){
   assert.equal(m.learn(rows.length,model.length),model.length);
   assert.deepEqual([...new Int32Array(m.memory.buffer,m.output(),model.length)],model);
  }
  console.log('Identical trained weights in JavaScript, C++ and Wasm',d,rows.length/2,'training pairs',expected.length,'bytes',hash(expected));
 }
 return {pairs:rows.length/2,input:hash(input),digest:hash(expected),models};
}
if(import.meta.main){
 const result=[0,1].map(d=>learn(d,JSON.parse(read('reader129/states'+d+'.json')),true));
 const data=JSON.stringify(result)+'\n';
 write('build/129/models.json',data);
 if(process.argv.includes('--verify'))assert.equal(hash(data),hash(read('reader129/models.json')));
}
