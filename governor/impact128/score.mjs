// Replay the fixed four-bit adapter against additional frozen states.
// Average and projection weights come exclusively from Phase 127.
import {inputs,prompts} from './inputs.mjs';
import {inputs as training,prompts as original} from '../risk127/inputs.mjs';
import f from '../risk127/features.json' with {type:'json'};
import other from './features.json' with {type:'json'};
import adapter from '../risk127/adapter.json' with {type:'json'};
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
const bytes=s=>Buffer.from(s,'base64'),F=Math.fround;
assert.equal(other.model,f.model);assert.deepEqual(other.tokens,f.tokens);
assert.deepEqual(f.prompts,original.map(hash));
const feature=bytes(other.x),past=bytes(f.x);
assert.deepEqual(other.prompts,prompts.map(hash));
assert.equal(feature.length,2304*prompts.length);
const hs=prompts.map((_,i)=>Array.from({length:576},(_,j)=>feature.readFloatLE(i*2304+4*j)));
const zero=()=>[0,0,0,0],add=(a,b)=>F(a+b),mul=(a,b)=>F(a*b);
const reduce=v=>add(add(v[0],v[1]),add(v[2],v[3]));
function dot(a,b){
 const lanes=zero();
 for(let i=0;i<a.length;i++)lanes[i%4]=add(lanes[i%4],mul(a[i],b[i]));
 return reduce(lanes);
}
export function score(wasm=null){
 const predictions=inputs.map(p=>[p.id]);
 for(const {bits,mode,fit,end,weights} of adapter.records.filter(k=>k.bits===4)){
  const table=bytes(f['q'+bits]),w=bytes(weights);
  assert.equal(w.length,9316);assert.equal(w.readUInt32LE(),32);assert.equal(hash(w),end);
  const stride=bits===4?20:36;
  const base=Array.from({length:6},(_,k)=>Array.from({length:576},(_,i)=>{
   const offset=(18*k+Math.floor(i/32))*stride;
   const j=i%32;
   const q=bits===8?table.readInt8(offset+4+j):((table[offset+4+j%16]>>(j>=16?4:0))&15)-8;
   return mul(q,table.readFloatLE(offset));
  }));
  const coeff=(n,len)=>Array.from({length:len},(_,i)=>w.readFloatLE(4*(n+i+1)));
  const A=zero().map((_,r)=>coeff(576*r,576));
  const B=base.map((_,k)=>coeff(2304+4*k,4));
  const rows=inputs.map(p=>prompts.indexOf(p.prompts[mode]));
  const data=Buffer.alloc(3888+86*2308),avg=Array(576).fill(0);
  table.copy(data);
  let n=0;
  for(const p of training){
   if(p.split!=='fit')continue;
   const j=original.indexOf(p.prompts[mode]);
   for(let k=0;k<576;k++)avg[k]=add(avg[k],past.readFloatLE(j*2304+k*4));
   past.copy(data,3888+2308*n,j*2304,(j+1)*2304);
   data.writeUInt32LE(p.role,3888+2308*n+2304);n++;
  }
  assert.equal(n,86);assert.equal(hash(data),fit);
  const x=wasm&&new WebAssembly.Instance(wasm).exports;
  if(x){
   new Uint8Array(x.memory.buffer,x.buffer(),x.bytes()).set(data);
   assert.equal(x.start(bits),1);
  }
  for(const tuned of [false,true]){
   if(tuned&&x)new Uint8Array(x.memory.buffer,x.checkpoint(),x.size()).set(w);
   for(const [i,j] of rows.entries()){
    const h=hs[j],a=h.map((v,k)=>mul(F(v-F(avg[k]/n)),0.0625));
    const z=A.map(r=>dot(a,r));
    const scores=base.map((row,k)=>add(mul(0.25,dot(h,row)),tuned?dot(B[k],z):0));
    assert(scores.every(Number.isFinite));
    if(x){
     new Float32Array(x.memory.buffer,x.probe(),576).set(h);
     assert.deepEqual(Array.from(new Float32Array(x.memory.buffer,x.scores(),6)),scores);
    }
    predictions[i].push(scores.map(y=>Math.round(y*10000)));
   }
  }
 }
 return predictions;
}
if(import.meta.main){
 const wasm=process.argv.includes('--wasm')?readFileSync('build/127/fit.wasm'):null;
 if(wasm)assert.equal(hash(wasm),adapter.wasm);
 const p=score(wasm?new WebAssembly.Module(wasm):null);
 if(process.argv.includes('--write'))writeFileSync('build/128/predictions.json',JSON.stringify(p)+'\n');
 else assert.deepEqual(p,JSON.parse(readFileSync('impact128/predictions.json')));
}
